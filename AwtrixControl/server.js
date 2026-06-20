import http from "node:http";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const publicDir = join(__dirname, "public");
const stateFile = join(__dirname, ".awtrix-control-state.json");
const port = Number(process.env.PORT || 4173);
const serialConnections = new Map();
const activeTaskSessionIds = new Set();
const execFileAsync = promisify(execFile);
const msftRegularUpdateIntervalMs = Number(process.env.MSFT_REGULAR_UPDATE_INTERVAL_MS || 60 * 1000);
const msftClosedUpdateIntervalMs = Number(process.env.MSFT_CLOSED_UPDATE_INTERVAL_MS || 60 * 60 * 1000);
const msftAppName = process.env.MSFT_APP_NAME || "MSFT";
let SerialPortClass;
let currentAwtrixTarget = "";
let taskQueue = Promise.resolve();
let msftUpdateTimer = null;
let msftUpdateInFlight = false;
let msftNextUpdateAt = null;
let hasConnectedAwtrixThisRun = false;
let lastMsftUpdate = {
  ok: false,
  skipped: true,
  reason: "MSFT updater has not run yet."
};

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function sendJson(res, status, body) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(JSON.stringify(body));
}

function withTaskLock(fn) {
  const next = taskQueue.then(fn, fn);
  taskQueue = next.catch(() => {});
  return next;
}

function rememberAwtrixTarget(ip) {
  const shouldRefreshMsft = !hasConnectedAwtrixThisRun || ip !== currentAwtrixTarget;
  currentAwtrixTarget = ip;
  hasConnectedAwtrixThisRun = true;
  persistControlState();
  if (shouldRefreshMsft) startMsftUpdater(0, true);
}

async function loadControlState() {
  try {
    const state = JSON.parse(await readFile(stateFile, "utf8"));
    if (typeof state.currentAwtrixTarget === "string") {
      currentAwtrixTarget = state.currentAwtrixTarget;
    }
  } catch {
    // State is optional; it is created after the first successful device request.
  }
}

function persistControlState() {
  writeFile(stateFile, `${JSON.stringify({ currentAwtrixTarget }, null, 2)}\n`, "utf8").catch((error) => {
    console.error(`Failed to save AWTRIX control state: ${error.message}`);
  });
}

function isPrivateTarget(hostname) {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.startsWith("192.168.") ||
    hostname.startsWith("10.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
  );
}

async function parseBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return "";
  return Buffer.concat(chunks).toString("utf8");
}

function parseSerialTarget(value) {
  const match = /^(serial|usb):(.+?)(?:@(\d+))?$/i.exec(value || "");
  if (!match) return null;
  return {
    path: match[2],
    baudRate: Number(match[3] || process.env.AWTRIX_SERIAL_BAUD || 115200)
  };
}

async function loadSerialPort() {
  if (SerialPortClass) return SerialPortClass;
  try {
    ({ SerialPort: SerialPortClass } = await import("serialport"));
    return SerialPortClass;
  } catch {
    throw new Error("USB serial mode requires the serialport package. Run npm install in AwtrixControl.");
  }
}

async function listWindowsPorts() {
  const command = [
    "$ErrorActionPreference = 'Stop';",
    "Get-PnpDevice -Class Ports |",
    "Where-Object { $_.Status -eq 'OK' } |",
    "Select-Object Status, FriendlyName, InstanceId |",
    "ConvertTo-Json -Compress"
  ].join(" ");
  const { stdout } = await execFileAsync("powershell.exe", [
    "-NoProfile",
    "-ExecutionPolicy",
    "Bypass",
    "-Command",
    command
  ], {
    windowsHide: true,
    timeout: 5000,
    maxBuffer: 1024 * 1024
  });

  const text = stdout.trim();
  if (!text) return [];
  const parsed = JSON.parse(text);
  const devices = Array.isArray(parsed) ? parsed : [parsed];
  return devices.map((device) => {
    const friendlyName = String(device.FriendlyName || "");
    const match = /\((COM\d+)\)/i.exec(friendlyName);
    return {
      path: match?.[1]?.toUpperCase() || "",
      target: match?.[1] ? `serial:${match[1].toUpperCase()}` : "",
      label: friendlyName,
      status: device.Status || "",
      instanceId: device.InstanceId || ""
    };
  }).filter((device) => device.path);
}

async function listSerialPorts() {
  if (process.platform === "win32") return listWindowsPorts();

  const SerialPort = await loadSerialPort();
  const ports = await SerialPort.list();
  return ports.map((portInfo) => ({
    path: portInfo.path,
    target: `serial:${portInfo.path}`,
    label: [portInfo.path, portInfo.manufacturer].filter(Boolean).join(" - "),
    status: "OK",
    instanceId: portInfo.pnpId || ""
  }));
}

async function serialPorts(req, res) {
  try {
    const ports = await listSerialPorts();
    sendJson(res, 200, { ok: true, ports });
  } catch (error) {
    sendJson(res, 500, { ok: false, error: error.message, ports: [] });
  }
}

async function getSerialConnection(path, baudRate) {
  const key = `${path}@${baudRate}`;
  const cached = serialConnections.get(key);
  if (cached?.port?.isOpen) return cached;
  if (cached?.openPromise) {
    await cached.openPromise;
    if (cached.port.isOpen) return cached;
  }

  const SerialPort = await loadSerialPort();
  const port = new SerialPort({ path, baudRate, autoOpen: false });
  const connection = {
    port,
    pending: new Map(),
    buffer: ""
  };

  port.on("data", (chunk) => {
    connection.buffer += chunk.toString("utf8");
    let newlineIndex;
    while ((newlineIndex = connection.buffer.indexOf("\n")) >= 0) {
      const line = connection.buffer.slice(0, newlineIndex).trim();
      connection.buffer = connection.buffer.slice(newlineIndex + 1);
      if (!line.startsWith("{")) continue;

      let message;
      try {
        message = JSON.parse(line);
      } catch {
        continue;
      }

      const waiter = connection.pending.get(message.id);
      if (!waiter) continue;
      clearTimeout(waiter.timeout);
      connection.pending.delete(message.id);
      waiter.resolve(message);
    }
  });

  const failPending = (error) => {
    for (const [id, waiter] of connection.pending) {
      clearTimeout(waiter.timeout);
      waiter.reject(error);
      connection.pending.delete(id);
    }
  };

  port.on("error", failPending);
  port.on("close", () => {
    serialConnections.delete(key);
    failPending(new Error(`Serial port ${path} closed.`));
  });

  connection.openPromise = new Promise((resolve, reject) => {
    port.open((error) => error ? reject(error) : resolve());
  });

  serialConnections.set(key, connection);
  try {
    await connection.openPromise;
  } catch (error) {
    serialConnections.delete(key);
    throw error;
  }
  connection.openPromise = null;
  return connection;
}

async function writeSerial(port, line) {
  await new Promise((resolve, reject) => {
    port.write(line, (writeError) => {
      if (writeError) {
        reject(writeError);
        return;
      }
      port.drain((drainError) => drainError ? reject(drainError) : resolve());
    });
  });
}

async function proxySerialAwtrix(target, path, method, payload) {
  const connection = await getSerialConnection(target.path, target.baudRate);
  const id = randomUUID();
  const message = { id, method, path };
  if (payload !== undefined && payload !== null) message.payload = payload;

  const responsePromise = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      connection.pending.delete(id);
      reject(new Error(`Timed out waiting for ${target.path}.`));
    }, Number(process.env.AWTRIX_SERIAL_TIMEOUT || 8000));
    connection.pending.set(id, { resolve, reject, timeout });
  });

  try {
    await writeSerial(connection.port, `${JSON.stringify(message)}\n`);
    return await responsePromise;
  } catch (error) {
    connection.pending.delete(id);
    throw error;
  }
}

function normalizeSerialData(response) {
  if (typeof response.data !== "string") return response.data;
  if (!String(response.contentType || "").includes("json")) return response.data;
  try {
    return JSON.parse(response.data);
  } catch {
    return response.data;
  }
}

async function proxyAwtrix(req, res) {
  let body;
  try {
    body = JSON.parse(await parseBody(req) || "{}");
  } catch {
    sendJson(res, 400, { ok: false, error: "Invalid JSON body." });
    return;
  }

  const { ip, path, method = "GET", payload } = body;
  try {
    const result = await requestAwtrix(ip, path, method, payload);
    if (result.ok) rememberAwtrixTarget(ip);
    sendJson(res, result.httpStatus, {
      ok: result.ok,
      status: result.status,
      data: result.data,
      ...(result.error ? { error: result.error } : {})
    });
  } catch (error) {
    sendJson(res, error.statusCode || 500, { ok: false, error: error.message });
  }
}

function requestError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function requestAwtrix(ip, path, method = "GET", payload) {
  if (!ip || typeof ip !== "string") {
    throw requestError(400, "Missing AWTRIX IP.");
  }
  if (!path || typeof path !== "string" || !path.startsWith("/api/")) {
    throw requestError(400, "Invalid API path.");
  }

  const serialTarget = parseSerialTarget(ip);
  if (serialTarget) {
    try {
      const response = await proxySerialAwtrix(serialTarget, path, method, payload);
      return {
        ok: response.ok,
        httpStatus: response.ok ? 200 : response.status,
        status: response.status,
        data: normalizeSerialData(response)
      };
    } catch (error) {
      throw requestError(502, error.message);
    }
  }

  let target;
  try {
    target = new URL(`http://${ip}${path}`);
  } catch {
    throw requestError(400, "Invalid AWTRIX target.");
  }

  if (!isPrivateTarget(target.hostname)) {
    throw requestError(400, "Only private LAN targets are allowed.");
  }

  const init = {
    method,
    headers: {}
  };
  if (payload !== undefined && payload !== null && method !== "GET") {
    init.headers["content-type"] = typeof payload === "string" ? "text/plain" : "application/json";
    init.body = typeof payload === "string" ? payload : JSON.stringify(payload);
  }

  try {
    const response = await fetch(target, init);
    const text = await response.text();
    let parsed = text;
    try {
      parsed = JSON.parse(text);
    } catch {
      // AWTRIX often returns plain OK.
    }
    return {
      ok: response.ok,
      httpStatus: response.ok ? 200 : response.status,
      status: response.status,
      data: parsed
    };
  } catch (error) {
    throw requestError(502, error.message);
  }
}

function getSessionId(body) {
  const sessionId = body.sessionId ?? body.SessionID;
  if (typeof sessionId !== "string" && typeof sessionId !== "number") return "";
  return String(sessionId).trim();
}

function taskStatusBody(extra = {}) {
  return {
    ok: true,
    activeTaskCount: activeTaskSessionIds.size,
    activeSessionIds: [...activeTaskSessionIds],
    awtrixTarget: currentAwtrixTarget,
    ...extra
  };
}

function usageColor(remainingPercent) {
  if (remainingPercent >= 60) return [0, 255, 0];
  if (remainingPercent >= 20) return [255, 128, 0];
  return [255, 0, 0];
}

function marketDisplayColor(price, previousClose) {
  if (!Number.isFinite(previousClose)) return [255, 255, 255];
  if (price > previousClose) return [255, 0, 0];
  if (price < previousClose) return [0, 255, 0];
  return [255, 255, 255];
}

function formatStockPrice(price) {
  return Number(price).toFixed(2).replace(/\.00$/, "");
}

function isWithinRegularTradingPeriod(meta) {
  const regularPeriod = meta?.currentTradingPeriod?.regular;
  const start = Number(regularPeriod?.start);
  const end = Number(regularPeriod?.end);
  const now = Date.now() / 1000;
  return Number.isFinite(start) && Number.isFinite(end) && now >= start && now < end;
}

async function fetchMsftQuote() {
  const url = "https://query1.finance.yahoo.com/v8/finance/chart/MSFT?range=1d&interval=1m";
  const response = await fetch(url, {
    headers: {
      "accept": "application/json",
      "user-agent": "AwtrixControl/0.1"
    }
  });
  if (!response.ok) {
    throw new Error(`Yahoo Finance returned HTTP ${response.status}.`);
  }

  const body = await response.json();
  const meta = body?.chart?.result?.[0]?.meta;
  if (!meta) throw new Error("Yahoo Finance response did not include quote metadata.");

  const price = Number(meta.regularMarketPrice ?? meta.chartPreviousClose);
  const previousClose = Number(meta.previousClose ?? meta.chartPreviousClose);
  if (!Number.isFinite(price)) throw new Error("Yahoo Finance response did not include a valid MSFT price.");

  return {
    price,
    previousClose,
    marketState: String(meta.marketState || "").toUpperCase(),
    isRegularMarket: isWithinRegularTradingPeriod(meta)
  };
}

async function updateMsftCustomApp() {
  if (msftUpdateInFlight) return lastMsftUpdate;
  if (!currentAwtrixTarget) {
    lastMsftUpdate = {
      ok: false,
      skipped: true,
      reason: "No connected AWTRIX target. Open the control panel and connect once first."
    };
    return lastMsftUpdate;
  }

  msftUpdateInFlight = true;
  try {
    const quote = await fetchMsftQuote();
    const payload = {
      icon: "0919",
      text: formatStockPrice(quote.price),
      color: marketDisplayColor(quote.price, quote.previousClose),
      background: [0, 0, 0],
      duration: 10,
      save: false
    };

    const result = await requestAwtrix(
      currentAwtrixTarget,
      `/api/custom?name=${encodeURIComponent(msftAppName)}`,
      "POST",
      payload
    );
    if (!result.ok) {
      throw new Error(`Failed to update CustomAPP/${msftAppName}: HTTP ${result.status}.`);
    }

    lastMsftUpdate = {
      ok: true,
      skipped: false,
      updatedAt: new Date().toISOString(),
      awtrixTarget: currentAwtrixTarget,
      app: msftAppName,
      price: quote.price,
      previousClose: quote.previousClose,
      marketState: quote.marketState,
      isRegularMarket: quote.isRegularMarket,
      payload
    };
    console.log(`Updated CustomAPP/${msftAppName}: ${payload.text} (${quote.marketState || "UNKNOWN"})`);
    return lastMsftUpdate;
  } catch (error) {
    lastMsftUpdate = {
      ok: false,
      skipped: false,
      updatedAt: new Date().toISOString(),
      error: error.message
    };
    console.error(`MSFT updater failed: ${error.message}`);
    return lastMsftUpdate;
  } finally {
    msftUpdateInFlight = false;
  }
}

function startMsftUpdater(initialDelayMs = 0, force = false) {
  if (msftUpdateTimer && !force) return;
  scheduleNextMsftUpdate(initialDelayMs);
}

function msftIntervalAfterUpdate(update) {
  if (update?.ok && update.isRegularMarket) return msftRegularUpdateIntervalMs;
  return msftClosedUpdateIntervalMs;
}

function scheduleNextMsftUpdate(delayMs) {
  if (msftUpdateTimer) clearTimeout(msftUpdateTimer);
  if (delayMs < 0) {
    msftNextUpdateAt = null;
    return;
  }

  msftNextUpdateAt = new Date(Date.now() + delayMs).toISOString();
  msftUpdateTimer = setTimeout(async () => {
    msftUpdateTimer = null;
    const update = await updateMsftCustomApp();
    scheduleNextMsftUpdate(msftIntervalAfterUpdate(update));
  }, delayMs);
}

function getUsageRemainingPercent(body) {
  const value = body.usageRemainingPercent ?? body.usageRemaining ?? body.UsageRemainingPercent;
  if (value === null || value === undefined || value === "") return null;

  const remainingPercent = Number(value);
  if (!Number.isFinite(remainingPercent)) return null;
  return Math.max(0, Math.min(100, Math.round(remainingPercent)));
}

async function showUsageOrIdleApp(remainingPercent) {
  if (remainingPercent === null) {
    await switchTaskApp("Idle");
    return { usageRemainingPercent: null, app: "Idle" };
  }

  const usagePayload = {
    icon: 61734,
    text: `R:${remainingPercent}%`,
    background: [0, 0, 0],
    color: usageColor(remainingPercent),
    duration: 60,
    save: false,
    lifetime: 60,
    lifetimeMode: 0
  };
  const updated = await requestAwtrix(currentAwtrixTarget, "/api/custom?name=Usage", "POST", usagePayload);
  if (!updated.ok) {
    throw requestError(updated.httpStatus || 502, "Failed to update CustomAPP/Usage.");
  }

  await switchTaskApp("Usage");
  return { usageRemainingPercent: remainingPercent, app: "Usage" };
}

async function switchTaskApp(name) {
  if (!currentAwtrixTarget) {
    throw requestError(409, "No connected AWTRIX target. Open the control panel and connect to a device first.");
  }

  const switched = await requestAwtrix(currentAwtrixTarget, "/api/switch", "POST", { name });
  if (!switched.ok) {
    throw requestError(switched.httpStatus || 502, `Failed to switch to CustomAPP/${name}.`);
  }

  rememberAwtrixTarget(currentAwtrixTarget);
}

async function parseJsonRequest(req, res) {
  try {
    return JSON.parse(await parseBody(req) || "{}");
  } catch {
    sendJson(res, 400, { ok: false, error: "Invalid JSON body." });
    return null;
  }
}

async function startTask(req, res) {
  const body = await parseJsonRequest(req, res);
  if (!body) return;

  const sessionId = getSessionId(body);
  if (!sessionId) {
    sendJson(res, 400, { ok: false, error: "Missing sessionId." });
    return;
  }

  try {
    const result = await withTaskLock(async () => {
      if (activeTaskSessionIds.has(sessionId)) {
        return taskStatusBody({ sessionId, ignored: true });
      }

      await switchTaskApp("working");
      activeTaskSessionIds.add(sessionId);
      return taskStatusBody({ sessionId, ignored: false });
    });
    sendJson(res, 200, result);
  } catch (error) {
    sendJson(res, error.statusCode || 500, { ok: false, error: error.message });
  }
}

async function endTask(req, res) {
  const body = await parseJsonRequest(req, res);
  if (!body) return;

  const sessionId = getSessionId(body);
  if (!sessionId) {
    sendJson(res, 400, { ok: false, error: "Missing sessionId." });
    return;
  }

  try {
    const result = await withTaskLock(async () => {
      const existed = activeTaskSessionIds.delete(sessionId);
      if (!existed) {
        return taskStatusBody({ sessionId, ignored: true });
      }

      if (activeTaskSessionIds.size === 0) {
        const idleResult = await showUsageOrIdleApp(getUsageRemainingPercent(body));
        return taskStatusBody({ sessionId, ignored: false, ...idleResult });
      }
      return taskStatusBody({ sessionId, ignored: false });
    });
    sendJson(res, 200, result);
  } catch (error) {
    sendJson(res, error.statusCode || 500, { ok: false, error: error.message });
  }
}

async function clearTasks(req, res) {
  try {
    const result = await withTaskLock(async () => {
      const clearedTaskCount = activeTaskSessionIds.size;
      activeTaskSessionIds.clear();
      return taskStatusBody({ clearedTaskCount });
    });
    sendJson(res, 200, result);
  } catch (error) {
    sendJson(res, error.statusCode || 500, { ok: false, error: error.message });
  }
}

async function msftStatus(req, res) {
  sendJson(res, 200, {
    ok: true,
    regularIntervalMs: msftRegularUpdateIntervalMs,
    closedIntervalMs: msftClosedUpdateIntervalMs,
    app: msftAppName,
    awtrixTarget: currentAwtrixTarget,
    updateInFlight: msftUpdateInFlight,
    nextUpdateAt: msftNextUpdateAt,
    lastUpdate: lastMsftUpdate
  });
}

async function refreshMsft(req, res) {
  const result = await updateMsftCustomApp();
  sendJson(res, result.ok ? 200 : 503, {
    ok: result.ok,
    update: result
  });
}

async function serveStatic(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const normalized = normalize(requested).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(publicDir, normalized);

  try {
    const file = await readFile(filePath);
    res.writeHead(200, {
      "content-type": mimeTypes[extname(filePath)] || "application/octet-stream",
      "cache-control": "no-store"
    });
    res.end(file);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/serial-ports") {
    await serialPorts(req, res);
    return;
  }
  if (req.method === "POST" && req.url === "/proxy") {
    await proxyAwtrix(req, res);
    return;
  }
  if (req.method === "POST" && req.url === "/tasks/start") {
    await startTask(req, res);
    return;
  }
  if (req.method === "POST" && req.url === "/tasks/end") {
    await endTask(req, res);
    return;
  }
  if (req.method === "POST" && req.url === "/tasks/clear") {
    await clearTasks(req, res);
    return;
  }
  if (req.method === "GET" && req.url === "/stocks/msft") {
    await msftStatus(req, res);
    return;
  }
  if (req.method === "POST" && req.url === "/stocks/msft/refresh") {
    await refreshMsft(req, res);
    return;
  }
  if (req.method === "GET" || req.method === "HEAD") {
    await serveStatic(req, res);
    return;
  }
  sendJson(res, 405, { ok: false, error: "Method not allowed." });
});

await loadControlState();

server.listen(port, () => {
  console.log(`AWTRIX Control running at http://localhost:${port}`);
});
