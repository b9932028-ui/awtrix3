import http from "node:http";
import { execFile, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const publicDir = join(__dirname, "public");
const port = Number(process.env.PORT || 4173);
const serialConnections = new Map();
const activeTaskSessionIds = new Set();
const execFileAsync = promisify(execFile);
const codexRateLimitTimeoutMs = Number(process.env.CODEX_RATE_LIMIT_TIMEOUT_MS || 5000);
let SerialPortClass;
let currentAwtrixTarget = "";
let taskQueue = Promise.resolve();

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
  currentAwtrixTarget = ip;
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

function getCodexCommand() {
  if (process.env.CODEX_APP_SERVER_COMMAND) return process.env.CODEX_APP_SERVER_COMMAND;
  return process.platform === "win32" ? "codex.cmd" : "codex";
}

function parseCodexUsageRemaining(message) {
  const buckets = message?.result?.rateLimitsByLimitId || {};
  const codexBucket = buckets.codex || message?.result?.rateLimits;
  const primary = codexBucket?.primary;
  if (!primary || primary.windowDurationMins !== 300) return null;

  const usedPercent = Number(primary.usedPercent);
  if (!Number.isFinite(usedPercent)) return null;
  return Math.max(0, Math.min(100, Math.round(100 - usedPercent)));
}

async function readCodexFiveHourRemaining() {
  return new Promise((resolve) => {
    const child = spawn(getCodexCommand(), ["app-server"], {
      cwd: __dirname,
      windowsHide: true,
      shell: process.platform === "win32",
      stdio: ["pipe", "pipe", "ignore"]
    });

    let buffer = "";
    let initialized = false;
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      child.kill();
      resolve(value);
    };

    const timeout = setTimeout(() => finish(null), codexRateLimitTimeoutMs);

    child.on("error", () => finish(null));
    child.on("exit", () => finish(null));
    child.stdout.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      let newlineIndex;
      while ((newlineIndex = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, newlineIndex).trim();
        buffer = buffer.slice(newlineIndex + 1);
        if (!line) continue;

        let message;
        try {
          message = JSON.parse(line);
        } catch {
          continue;
        }

        if (message.id === 1 && !initialized) {
          initialized = true;
          child.stdin.write(`${JSON.stringify({ method: "initialized", params: {} })}\n`);
          child.stdin.write(`${JSON.stringify({ method: "account/rateLimits/read", id: 2 })}\n`);
        }

        if (message.id === 2) {
          finish(parseCodexUsageRemaining(message));
        }
      }
    });

    child.stdin.write(`${JSON.stringify({
      method: "initialize",
      id: 1,
      params: {
        clientInfo: {
          name: "awtrix_control",
          title: "AWTRIX Control",
          version: "0.1.0"
        }
      }
    })}\n`);
  });
}

function usageColor(remainingPercent) {
  if (remainingPercent >= 60) return [0, 255, 0];
  if (remainingPercent >= 20) return [255, 128, 0];
  return [255, 0, 0];
}

async function showUsageOrIdleApp() {
  const remainingPercent = await readCodexFiveHourRemaining();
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
        const idleResult = await showUsageOrIdleApp();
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
  if (req.method === "GET" || req.method === "HEAD") {
    await serveStatic(req, res);
    return;
  }
  sendJson(res, 405, { ok: false, error: "Method not allowed." });
});

server.listen(port, () => {
  console.log(`AWTRIX Control running at http://localhost:${port}`);
});
