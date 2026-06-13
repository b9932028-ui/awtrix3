const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const translations = {
  zh: {
    subtitle: "本機控制後台",
    tabDashboard: "總覽",
    tabApps: "Apps",
    tabMessage: "通知與自訂頁",
    tabDrawing: "矩陣繪圖",
    tabLighting: "燈光與指示",
    tabSettings: "設定",
    tabSystem: "系統",
    deviceIp: "裝置 IP",
    refreshPorts: "序列埠",
    noSerialPorts: "沒有可用序列埠",
    serialPortsError: "序列埠讀取失敗",
    chooseSerialPort: "選擇序列埠",
    refresh: "更新",
    idle: "待命",
    liveStatus: "即時狀態",
    quickControls: "快速控制",
    powerOn: "開啟螢幕",
    powerOff: "關閉螢幕",
    previousApp: "上一頁",
    nextApp: "下一頁",
    availableEffects: "可用效果",
    effectsNote: "這些效果可填進 Custom App 或 Notification 的 effect 欄位作為背景動畫。",
    load: "讀取",
    appLoop: "輪播清單",
    hiddenApps: "隱藏 App",
    switchApp: "切換到指定 App",
    switch: "切換",
    notification: "通知",
    text: "文字",
    duration: "秒數",
    color: "顏色",
    hold: "按鍵解除",
    wakeup: "喚醒螢幕",
    sendNotification: "送出通知",
    dismissNotification: "解除通知",
    customApp: "自訂 App",
    existingCustomApp: "既有 App",
    customStoreNote: "新版韌體可讀回自訂 App 的目前顯示狀態；更新仍會用下面表單內容覆蓋該 App。",
    appName: "App 名稱",
    background: "背景",
    icon: "圖示",
    noScroll: "不捲動",
    center: "置中",
    showInLoop: "參與輪播",
    saveFlash: "保存到 Flash",
    createCustom: "建立新 App",
    updateCustom: "更新既有 App",
    updateAndSwitch: "更新後切換",
    delete: "刪除",
    rawJson: "進階 JSON",
    send: "送出",
    matrixPainter: "32x8 矩陣繪圖",
    clear: "清除",
    sendMatrix: "送出矩陣",
    moodlight: "Moodlight",
    brightness: "亮度",
    kelvin: "色溫 K",
    setColor: "設定顏色",
    setKelvin: "設定色溫",
    turnOff: "關閉",
    indicators: "指示燈",
    clearIndicators: "清除指示燈",
    settings: "設定",
    nativeApps: "內建 App 管理",
    nativeAppsNote: "這些開關對應 AWTRIX settings 裡的 TIM/DAT/TEMP/HUM/BAT；變更後可能需要重開機才會完全套用。",
    save: "儲存",
    system: "系統",
    sound: "聲音",
    soundOutput: "聲音輸出",
    volume: "音量",
    testBeep: "測試 Beep",
    unchanged: "不變更",
    on: "開",
    off: "關",
    sleep30: "睡眠 30 秒",
    reboot: "重開機",
    updateFirmware: "韌體更新",
    resetSettings: "重設設定",
    eraseDevice: "清除裝置",
    responseLog: "回應紀錄",
    cancel: "取消",
    confirm: "確認",
    working: "處理中",
    ok: "完成",
    error: "錯誤",
    typeConfirm: "請輸入 CONFIRM 以繼續。",
    dangerousTitle: "危險操作確認",
    dangerousText: "這個操作可能中斷裝置或清除設定。",
    customDeleteText: "這會刪除指定 custom app。",
    app: "App",
    deleteAction: "刪除"
  },
  en: {
    subtitle: "Local control panel",
    tabDashboard: "Dashboard",
    tabApps: "Apps",
    tabMessage: "Notify & Custom",
    tabDrawing: "Matrix Painter",
    tabLighting: "Lighting",
    tabSettings: "Settings",
    tabSystem: "System",
    deviceIp: "Device IP",
    refreshPorts: "Ports",
    noSerialPorts: "No serial ports",
    serialPortsError: "Port scan failed",
    chooseSerialPort: "Choose serial port",
    refresh: "Refresh",
    idle: "Idle",
    liveStatus: "Live status",
    quickControls: "Quick controls",
    powerOn: "Power on",
    powerOff: "Power off",
    previousApp: "Previous app",
    nextApp: "Next app",
    availableEffects: "Available effects",
    effectsNote: "Use these names in the effect field of a Custom App or Notification as animated backgrounds.",
    load: "Load",
    appLoop: "App loop",
    hiddenApps: "Hidden apps",
    switchApp: "Switch to app",
    switch: "Switch",
    notification: "Notification",
    text: "Text",
    duration: "Seconds",
    color: "Color",
    hold: "Hold",
    wakeup: "Wake screen",
    sendNotification: "Send notification",
    dismissNotification: "Dismiss notification",
    customApp: "Custom App",
    existingCustomApp: "Existing app",
    customStoreNote: "Newer firmware can read back the current Custom App display state; updating still overwrites the app with the form below.",
    appName: "App name",
    background: "Background",
    icon: "Icon",
    noScroll: "No scroll",
    center: "Center",
    showInLoop: "Show in loop",
    saveFlash: "Save to Flash",
    createCustom: "Create new app",
    updateCustom: "Update existing app",
    updateAndSwitch: "Update & switch",
    delete: "Delete",
    rawJson: "Advanced JSON",
    send: "Send",
    matrixPainter: "32x8 Matrix Painter",
    clear: "Clear",
    sendMatrix: "Send matrix",
    moodlight: "Moodlight",
    brightness: "Brightness",
    kelvin: "Kelvin",
    setColor: "Set color",
    setKelvin: "Set kelvin",
    turnOff: "Turn off",
    indicators: "Indicators",
    clearIndicators: "Clear indicators",
    settings: "Settings",
    nativeApps: "Native App management",
    nativeAppsNote: "These toggles map to TIM/DAT/TEMP/HUM/BAT in AWTRIX settings; changes may require a reboot to fully apply.",
    save: "Save",
    system: "System",
    sound: "Sound",
    soundOutput: "Sound output",
    volume: "Volume",
    testBeep: "Test beep",
    unchanged: "Unchanged",
    on: "On",
    off: "Off",
    sleep30: "Sleep 30s",
    reboot: "Reboot",
    updateFirmware: "Firmware update",
    resetSettings: "Reset settings",
    eraseDevice: "Erase device",
    responseLog: "Response log",
    cancel: "Cancel",
    confirm: "Confirm",
    working: "Working",
    ok: "Done",
    error: "Error",
    typeConfirm: "Type CONFIRM to continue.",
    dangerousTitle: "Dangerous action",
    dangerousText: "This may interrupt the device or clear settings.",
    customDeleteText: "This will delete the selected custom app.",
    app: "App",
    deleteAction: "Delete"
  }
};

const settingGroups = [
  {
    key: "display",
    title: { zh: "顯示與輪播", en: "Display & loop" },
    fields: [
      { key: "ATIME", type: "number", label: { zh: "每個 App 顯示時間", en: "App display time" }, desc: { zh: "輪播中每個 App 停留的秒數。", en: "Seconds each app remains visible in the loop." }, hint: "positive integer" },
      { key: "ATRANS", type: "boolean", label: { zh: "自動切換 App", en: "Auto switch apps" }, desc: { zh: "開啟後 AWTRIX 會依輪播順序自動切到下一頁。", en: "When enabled, AWTRIX advances through the app loop automatically." } },
      { key: "TEFF", type: "select-number", label: { zh: "切換動畫", en: "Transition effect" }, desc: { zh: "App 切換時的動畫。", en: "Animation used when switching between apps." }, options: [
        ["0", "Random"],
        ["1", "Slide"],
        ["2", "Dim"],
        ["3", "Zoom"],
        ["4", "Rotate"],
        ["5", "Pixelate"],
        ["6", "Curtain"],
        ["7", "Ripple"],
        ["8", "Blink"],
        ["9", "Reload"],
        ["10", "Fade"]
      ] },
      { key: "TSPEED", type: "number", label: { zh: "切換動畫速度", en: "Transition speed" }, desc: { zh: "切換動畫花費時間，單位毫秒。數字越大越慢。", en: "Transition duration in milliseconds. Higher values are slower." }, hint: "ms" },
      { key: "SSPEED", type: "number", label: { zh: "文字捲動速度", en: "Scroll speed" }, desc: { zh: "以百分比調整文字捲動速度，100 是預設值。", en: "Text scroll speed percentage. 100 is the default." }, hint: "percent" },
      { key: "BRI", type: "range", label: { zh: "矩陣亮度", en: "Matrix brightness" }, desc: { zh: "LED 矩陣亮度，0 最暗、255 最亮。", en: "LED matrix brightness. 0 is dimmest, 255 is brightest." }, hint: "0-255" },
      { key: "ABRI", type: "boolean", label: { zh: "自動亮度", en: "Auto brightness" }, desc: { zh: "使用裝置的自動亮度控制。", en: "Use the device's automatic brightness control." } },
      { key: "MATP", type: "boolean", label: { zh: "矩陣電源", en: "Matrix power" }, desc: { zh: "啟用或停用 LED 矩陣，類似 power API，但不一定有關機動畫。", en: "Enable or disable the LED matrix, similar to the power API without the animation." } },
      { key: "GAMMA", type: "number", label: { zh: "顯示 Gamma", en: "Display gamma" }, desc: { zh: "LED 顯示的 gamma 校正值。這是裝置實際回傳欄位，官方 API settings 表格未列出；不確定時建議維持原值。", en: "Gamma correction for the LED display. This is returned by the device but not listed in the official settings table; keep the current value if unsure." }, hint: "example: 1.9" },
      { key: "MAT", type: "number", label: { zh: "矩陣排列", en: "Matrix layout" }, desc: { zh: "Matrix layout 代碼。這是裝置實際回傳欄位，通常只在硬體矩陣排列不同時才需要調整。", en: "Matrix layout code returned by the device. Usually only changed for different hardware matrix wiring/layout." }, hint: "advanced" }
    ]
  },
  {
    key: "timeDate",
    title: { zh: "時間與日期", en: "Time & date" },
    fields: [
      { key: "TMODE", type: "number", label: { zh: "時間 App 樣式", en: "Time app style" }, desc: { zh: "內建時間 App 的顯示模式。", en: "Display mode for the native Time app." }, hint: "0-6" },
      { key: "TFORMAT", type: "text", label: { zh: "時間格式", en: "Time format" }, desc: { zh: "strftime 風格格式，例如 %H:%M、%H:%M:%S、%l:%M %p。", en: "strftime-like format, such as %H:%M, %H:%M:%S, or %l:%M %p." }, hint: "%H:%M" },
      { key: "DFORMAT", type: "text", label: { zh: "日期格式", en: "Date format" }, desc: { zh: "日期格式，例如 %m/%d、%y-%m-%d、%d.%m.%y。", en: "Date format, such as %m/%d, %y-%m-%d, or %d.%m.%y." }, hint: "%m/%d" },
      { key: "WD", type: "boolean", label: { zh: "顯示星期", en: "Show weekday" }, desc: { zh: "控制時間 App 是否顯示星期列。", en: "Controls whether the Time app shows the weekday row." } },
      { key: "SOM", type: "boolean", label: { zh: "週一作為一週開始", en: "Week starts Monday" }, desc: { zh: "開啟時星期列以週一開始。", en: "When enabled, the weekday row starts on Monday." } },
      { key: "CEL", type: "boolean", label: { zh: "使用攝氏溫度", en: "Use Celsius" }, desc: { zh: "開啟為攝氏，關閉為華氏。", en: "Enabled means Celsius; disabled means Fahrenheit." } },
      { key: "UPPERCASE", type: "boolean", label: { zh: "文字大寫", en: "Uppercase text" }, desc: { zh: "全域文字是否強制大寫。", en: "Whether global text is forced to uppercase." } }
    ]
  },
  {
    key: "colors",
    title: { zh: "顏色", en: "Colors" },
    fields: [
      { key: "TCOL", type: "color", label: { zh: "全域文字顏色", en: "Global text color" }, desc: { zh: "預設文字顏色。", en: "Default text color." } },
      { key: "TIME_COL", type: "color", label: { zh: "時間顏色", en: "Time color" }, desc: { zh: "Time App 文字顏色；部分韌體可用 0 代表使用全域顏色。", en: "Text color for Time app; some firmware accepts 0 for global color." } },
      { key: "DATE_COL", type: "color", label: { zh: "日期顏色", en: "Date color" }, desc: { zh: "Date App 文字顏色。", en: "Text color for Date app." } },
      { key: "TEMP_COL", type: "color", label: { zh: "溫度顏色", en: "Temperature color" }, desc: { zh: "Temperature App 文字顏色。", en: "Text color for Temperature app." } },
      { key: "HUM_COL", type: "color", label: { zh: "濕度顏色", en: "Humidity color" }, desc: { zh: "Humidity App 文字顏色。", en: "Text color for Humidity app." } },
      { key: "BAT_COL", type: "color", label: { zh: "電池顏色", en: "Battery color" }, desc: { zh: "Battery App 文字顏色。", en: "Text color for Battery app." } },
      { key: "CHCOL", type: "color", label: { zh: "日曆標題顏色", en: "Calendar header color" }, desc: { zh: "時間 App 日曆模式的標題顏色。", en: "Header color in the Time app calendar mode." } },
      { key: "CBCOL", type: "color", label: { zh: "日曆主體顏色", en: "Calendar body color" }, desc: { zh: "時間 App 日曆模式的主體背景/區塊顏色。", en: "Body/block color in the Time app calendar mode." } },
      { key: "CTCOL", type: "color", label: { zh: "日曆文字顏色", en: "Calendar text color" }, desc: { zh: "時間 App 日曆模式中的文字顏色。", en: "Text color in the Time app calendar mode." } },
      { key: "WDCA", type: "color", label: { zh: "目前星期顏色", en: "Active weekday color" }, desc: { zh: "星期列中今天的顏色。", en: "Color for today in the weekday row." } },
      { key: "WDCI", type: "color", label: { zh: "非目前星期顏色", en: "Inactive weekday color" }, desc: { zh: "星期列中其他天的顏色。", en: "Color for other weekdays in the weekday row." } },
      { key: "CCORRECTION", type: "rgb", label: { zh: "色彩校正", en: "Color correction" }, desc: { zh: "RGB 校正值，輸入例如 255,255,255。", en: "RGB correction values, for example 255,255,255." }, hint: "R,G,B" },
      { key: "CTEMP", type: "rgb", label: { zh: "色溫校正", en: "Color temperature correction" }, desc: { zh: "RGB 色溫校正值，輸入例如 255,240,220。", en: "RGB color temperature correction, for example 255,240,220." }, hint: "R,G,B" }
    ]
  },
  {
    key: "native",
    title: { zh: "內建 App", en: "Native apps" },
    fields: [
      { key: "TIM", type: "boolean", label: { zh: "時間 App", en: "Time app" }, desc: { zh: "啟用或停用內建 Time App。需要重開機才會完全套用。", en: "Enable or disable the native Time app. Requires reboot to fully apply." } },
      { key: "DAT", type: "boolean", label: { zh: "日期 App", en: "Date app" }, desc: { zh: "啟用或停用內建 Date App。需要重開機才會完全套用。", en: "Enable or disable the native Date app. Requires reboot to fully apply." } },
      { key: "TEMP", type: "boolean", label: { zh: "溫度 App", en: "Temperature app" }, desc: { zh: "啟用或停用內建 Temperature App。需要重開機才會完全套用。", en: "Enable or disable the native Temperature app. Requires reboot to fully apply." } },
      { key: "HUM", type: "boolean", label: { zh: "濕度 App", en: "Humidity app" }, desc: { zh: "啟用或停用內建 Humidity App。需要重開機才會完全套用。", en: "Enable or disable the native Humidity app. Requires reboot to fully apply." } },
      { key: "BAT", type: "boolean", label: { zh: "電池 App", en: "Battery app" }, desc: { zh: "啟用或停用內建 Battery App。需要重開機才會完全套用。", en: "Enable or disable the native Battery app. Requires reboot to fully apply." } }
    ]
  },
  {
    key: "systemBehavior",
    title: { zh: "系統行為", en: "System behavior" },
    fields: [
      { key: "BLOCKN", type: "boolean", label: { zh: "鎖定實體按鍵", en: "Block hardware buttons" }, desc: { zh: "阻擋裝置上的實體導覽按鍵，但仍會送出 MQTT 按鍵事件。", en: "Blocks physical navigation buttons while still publishing button events over MQTT." } },
      { key: "SOUND", type: "boolean", label: { zh: "聲音輸出", en: "Sound output" }, desc: { zh: "啟用或停用聲音輸出。這在螢幕上的 SOUND 選單有列出，但官方 API settings 表格沒有列。", en: "Enables or disables sound output. It is listed in the on-screen SOUND menu, but not in the official API settings table." } },
      { key: "VOL", type: "number", label: { zh: "音量", en: "Volume" }, desc: { zh: "蜂鳴器或 DFPlayer 音量。若 SOUND 關閉，即使音量不是 0 也不會播放。", en: "Buzzer or DFPlayer volume. If SOUND is disabled, playback stays silent even when volume is not zero." }, hint: "0-30" },
      { key: "OVERLAY", type: "select", label: { zh: "全域覆蓋效果", en: "Global overlay" }, desc: { zh: "套在所有畫面上的全域 overlay 效果。", en: "Global overlay effect applied over all screens." }, options: [
        ["clear", "Clear"],
        ["snow", "Snow"],
        ["rain", "Rain"],
        ["drizzle", "Drizzle"],
        ["storm", "Storm"],
        ["thunder", "Thunder"],
        ["frost", "Frost"]
      ] }
    ]
  }
];

const state = {
  lang: localStorage.getItem("awtrixLang") || "zh",
  loopEntries: [],
  allApps: [],
  customApps: [],
  selectedCustomApp: null,
  serialPorts: [],
  matrix: Array.from({ length: 8 }, () => Array(32).fill("#000000"))
};

const nativeApps = new Set(["Time", "Date", "Temperature", "Humidity", "Battery"]);

function t(key) {
  return translations[state.lang][key] || translations.en[key] || key;
}

function setStatus(kind, keyOrText) {
  const pill = $("#statusPill");
  pill.className = `status-pill ${kind}`;
  pill.textContent = translations[state.lang][keyOrText] || keyOrText;
}

function log(data) {
  $("#logOutput").textContent = JSON.stringify(data, null, 2);
}

function renderSerialPorts(ports = [], placeholderKey = "chooseSerialPort") {
  const select = $("#serialPortSelect");
  if (!select) return;
  const options = ports.map((port) => {
    const label = [port.path, port.label].filter(Boolean).join(" - ");
    return `<option value="${escapeAttr(port.target)}">${escapeAttr(label)}</option>`;
  }).join("");
  select.innerHTML = `<option value="">${escapeAttr(t(placeholderKey))}</option>${options}`;
}

async function loadSerialPorts() {
  const select = $("#serialPortSelect");
  if (!select) return [];
  select.disabled = true;
  try {
    const res = await fetch("/serial-ports");
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || "Unable to list serial ports.");
    state.serialPorts = json.ports || [];
    renderSerialPorts(state.serialPorts, state.serialPorts.length ? "chooseSerialPort" : "noSerialPorts");
    return state.serialPorts;
  } catch (error) {
    state.serialPorts = [];
    renderSerialPorts([], "serialPortsError");
    log({ ok: false, error: error.message });
    return [];
  } finally {
    select.disabled = false;
  }
}

function hexToRgb888(hex) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r << 16) + (g << 8) + b;
}

async function awtrix(path, method = "GET", payload) {
  setStatus("idle", "working");
  const res = await fetch("/proxy", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ip: $("#ipInput").value.trim(), path, method, payload })
  });
  const json = await res.json();
  log(json);
  setStatus(json.ok ? "ok" : "error", json.ok ? "ok" : "error");
  if (!json.ok) throw new Error(json.error || `HTTP ${json.status}`);
  return json.data;
}

function renderLanguage() {
  document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : "en";
  $$("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  $("#langToggle").textContent = state.lang === "zh" ? "EN" : "中文";
  renderSerialPorts(state.serialPorts, state.serialPorts.length ? "chooseSerialPort" : "noSerialPorts");
  if ($("#statusPill").classList.contains("idle")) $("#statusPill").textContent = t("idle");
  renderSettingsForm(collectSettingsPayload());
  renderNativeApps(collectNativePayload());
  renderSoundChoice(collectSoundValue());
}

function setupTabs() {
  $$(".tab").forEach((button) => {
    button.addEventListener("click", async () => {
      $$(".tab").forEach((tab) => tab.classList.remove("active"));
      $$(".panel").forEach((panel) => panel.classList.remove("active"));
      button.classList.add("active");
      $(`#${button.dataset.tab}`).classList.add("active");

      try {
        if (button.dataset.tab === "apps") {
          await Promise.allSettled([loadSettings(), refreshLoop()]);
        } else if (button.dataset.tab === "message") {
          await refreshLoop();
        } else if (button.dataset.tab === "settings") {
          await loadSettings();
        }
      } catch (error) {
        setStatus("error", "error");
        log({ ok: false, error: error.message });
      }
    });
  });
}

function renderStats(data) {
  const entries = data && typeof data === "object" ? Object.entries(data) : [["response", data]];
  $("#statsList").innerHTML = entries.map(([key, value]) => `
    <div class="kv"><small>${key}</small><strong>${JSON.stringify(value)}</strong></div>
  `).join("");
}

async function refreshStats() {
  const data = await awtrix("/api/stats");
  renderStats(data);
}

async function refreshLoop() {
  const data = await awtrix("/api/loop");
  const entries = Object.entries(data || {});
  state.loopEntries = entries.map(([name, index]) => ({ name, index }));
  await loadCustomApps();
  try {
    const apps = await awtrix("/api/apps");
    state.allApps = Array.isArray(apps)
      ? apps.map((app) => (typeof app === "string" ? { name: app, showInLoop: true } : app))
      : state.loopEntries.map((entry) => ({ ...entry, showInLoop: true }));
  } catch (error) {
    state.allApps = state.loopEntries.map((entry) => ({ ...entry, showInLoop: true }));
  }
  renderSwitchableAppList("#loopList", state.loopEntries);
  const hiddenApps = state.allApps.filter(({ name, showInLoop = true }) => !nativeApps.has(name) && showInLoop === false);
  renderSwitchableAppList("#hiddenAppList", hiddenApps);
  renderCustomExisting();
}

function renderSwitchableAppList(selector, apps) {
  const list = $(selector);
  if (!list) return;
  list.innerHTML = apps.length ? apps.map(({ name, index }) => `
    <span class="loop-item">
      <strong>${escapeAttr(name)}</strong>
      <small>${index ?? "-"}</small>
      <button data-switch="${escapeAttr(name)}">${t("switch")}</button>
    </span>
  `).join("") : `<span class="loop-item"><strong>-</strong></span>`;
  list.querySelectorAll("[data-switch]").forEach((button) => {
    button.addEventListener("click", () => switchApp(button.dataset.switch, { clearTasks: true }));
  });
}

function renderCustomExisting() {
  const appSource = state.allApps.length ? state.allApps : state.loopEntries;
  const customAppMap = new Map();
  for (const app of appSource) {
    if (app.name && !nativeApps.has(app.name)) customAppMap.set(app.name, app);
  }
  for (const app of state.customApps) {
    if (app.name && !nativeApps.has(app.name)) customAppMap.set(app.name, { ...customAppMap.get(app.name), ...app });
  }
  const customApps = [...customAppMap.values()];
  const select = $("#customExisting");
  select.innerHTML = customApps.length
    ? customApps.map(({ name, showInLoop = true }) => `<option value="${escapeAttr(name)}" data-show-in-loop="${showInLoop ? "true" : "false"}">${escapeAttr(name)}</option>`).join("")
    : `<option value="">-</option>`;
}

async function loadCustomApps() {
  try {
    const data = await awtrix("/api/custom");
    state.customApps = Array.isArray(data) ? data : data?.name ? [data] : [];
  } catch {
    state.customApps = [];
  }
  if (state.selectedCustomApp?.name) {
    state.selectedCustomApp = state.customApps.find((app) => app.name === state.selectedCustomApp.name) || state.selectedCustomApp;
  }
  return state.customApps;
}

async function loadEffects() {
  const data = await awtrix("/api/effects");
  const effects = Array.isArray(data) ? data : Object.values(data || {});
  $("#effectsList").innerHTML = effects.map((effect) => `<button class="chip" data-effect="${effect}">${effect}</button>`).join("");
  $$("[data-effect]").forEach((button) => {
    button.addEventListener("click", () => {
      $("#customText").value = button.dataset.effect;
      $("#rawJson").value = JSON.stringify({ text: button.dataset.effect, effect: button.dataset.effect, duration: 10 }, null, 2);
    });
  });
}

async function clearTaskList() {
  const res = await fetch("/tasks/clear", { method: "POST" });
  const json = await res.json();
  log(json);
  if (!json.ok) throw new Error(json.error || `HTTP ${res.status}`);
  return json;
}

async function switchApp(name, { clearTasks = false } = {}) {
  if (clearTasks) await clearTaskList();
  await awtrix("/api/switch", "POST", { name });
}

function payloadFromMessage(prefix) {
  const text = $(`#${prefix}Text`).value;
  const duration = Number($(`#${prefix}Duration`).value || 5);
  const color = $(`#${prefix}Color`).value;
  return { text, duration, color };
}

function setupMessages() {
  $("#sendNotify").addEventListener("click", async () => {
    const payload = payloadFromMessage("notify");
    payload.hold = $("#notifyHold").checked;
    payload.wakeup = $("#notifyWakeup").checked;
    await awtrix("/api/notify", "POST", payload);
  });
  $("#dismissNotify").addEventListener("click", () => awtrix("/api/notify/dismiss", "POST", ""));
  $("#customExisting").addEventListener("change", loadSelectedCustom);
  $("#refreshCustomApps").addEventListener("click", async () => {
    await refreshLoop();
    await loadSelectedCustom();
  });
  $("#createCustom").addEventListener("click", () => sendCustom("create"));
  $("#updateCustom").addEventListener("click", () => sendCustom("update"));
  $("#switchCustom").addEventListener("click", async () => {
    await sendCustom("update");
    await switchApp($("#customName").value.trim());
  });
  $("#deleteCustom").addEventListener("click", async () => {
    if (await confirmDanger(t("customDeleteText"))) {
      await awtrix(`/api/custom?name=${encodeURIComponent($("#customName").value.trim())}`, "POST", "");
      state.selectedCustomApp = null;
      await refreshLoop();
    }
  });
  $("#sendRaw").addEventListener("click", async () => {
    const payload = $("#rawMethod").value === "GET" ? undefined : JSON.parse($("#rawJson").value || "{}");
    await awtrix($("#rawEndpoint").value, $("#rawMethod").value, payload);
  });
}

async function loadSelectedCustom() {
  const selected = $("#customExisting").value;
  if (!selected) return;
  $("#customName").value = selected;
  const option = $("#customExisting").selectedOptions[0];
  $("#customShowInLoop").checked = option?.dataset.showInLoop !== "false";
  await loadCustomAppDetails(selected);
}

async function loadCustomAppDetails(name) {
  let app = state.customApps.find((entry) => entry.name === name);
  try {
    const data = await awtrix(`/api/custom?name=${encodeURIComponent(name)}`);
    if (data && data.name) app = data;
  } catch {
    // Older firmware can still populate the name and loop flag from /api/apps.
  }
  if (!app) {
    return;
  }
  state.selectedCustomApp = app;
  applyCustomAppToForm(app);
}

function applyCustomAppToForm(app) {
  $("#customName").value = app.name || $("#customName").value;
  const text = Array.isArray(app.fragments) && app.fragments.length ? app.fragments.join("") : app.text;
  if (text !== undefined && text !== null) $("#customText").value = text;
  if (app.duration !== undefined) $("#customDuration").value = Math.max(1, Number(app.duration) || 1);
  if (app.color !== undefined) $("#customColor").value = normalizeColor(app.color);
  if (app.background !== undefined) $("#customBg").value = normalizeColor(app.background);
  $("#customIcon").value = app.icon || "";
  if (app.noScroll !== undefined) $("#customNoScroll").checked = Boolean(app.noScroll);
  if (app.center !== undefined) $("#customCenter").checked = Boolean(app.center);
  if (app.showInLoop !== undefined) $("#customShowInLoop").checked = Boolean(app.showInLoop);
  $("#customSave").checked = Boolean(app.saved);
}

async function sendCustom(mode) {
  const name = $("#customName").value.trim();
  if (!name) throw new Error("Custom app name is required.");
  if (mode === "update" && state.allApps.length && !state.allApps.some((entry) => entry.name === name)) {
    throw new Error(`Custom app "${name}" is not known by the device. Refresh the loop or create it first.`);
  }
  const payload = payloadFromMessage("custom");
  payload.background = $("#customBg").value;
  payload.noScroll = $("#customNoScroll").checked;
  payload.center = $("#customCenter").checked;
  payload.showInLoop = $("#customShowInLoop").checked;
  if ($("#customIcon").value.trim()) payload.icon = $("#customIcon").value.trim();
  if ($("#customSave").checked) payload.save = true;
  await awtrix(`/api/custom?name=${encodeURIComponent(name)}`, "POST", payload);
  await refreshLoop();
  await loadCustomAppDetails(name);
}

function setupMatrix() {
  const grid = $("#matrixGrid");
  grid.innerHTML = "";
  for (let y = 0; y < 8; y += 1) {
    for (let x = 0; x < 32; x += 1) {
      const pixel = document.createElement("button");
      pixel.className = "pixel";
      pixel.type = "button";
      pixel.dataset.x = x;
      pixel.dataset.y = y;
      pixel.addEventListener("click", () => {
        state.matrix[y][x] = $("#paintColor").value;
        pixel.style.background = state.matrix[y][x];
      });
      grid.append(pixel);
    }
  }
  $("#clearMatrix").addEventListener("click", () => {
    state.matrix = Array.from({ length: 8 }, () => Array(32).fill("#000000"));
    $$(".pixel").forEach((pixel) => {
      pixel.style.background = "#000000";
    });
  });
  $("#sendMatrix").addEventListener("click", async () => {
    const bmp = state.matrix.flatMap((row) => row.map(hexToRgb888));
    await awtrix("/api/custom?name=matrix_paint", "POST", {
      draw: [{ db: [0, 0, 32, 8, bmp] }],
      duration: 10
    });
    await switchApp("matrix_paint");
  });
}

function setupLighting() {
  $("#sendMoodColor").addEventListener("click", () => awtrix("/api/moodlight", "POST", {
    brightness: Number($("#moodBrightness").value),
    color: $("#moodColor").value
  }));
  $("#sendMoodKelvin").addEventListener("click", () => awtrix("/api/moodlight", "POST", {
    brightness: Number($("#moodBrightness").value),
    kelvin: Number($("#moodKelvin").value)
  }));
  $("#clearMood").addEventListener("click", () => awtrix("/api/moodlight", "POST", ""));
  $$("[data-send-indicator]").forEach((button) => {
    button.addEventListener("click", async () => {
      const indicator = button.dataset.sendIndicator;
      const color = $(`[data-indicator-color="${indicator}"]`).value;
      const payload = { color };
      if ($("#indicatorBlink").value) payload.blink = Number($("#indicatorBlink").value);
      if ($("#indicatorFade").value) payload.fade = Number($("#indicatorFade").value);
      await awtrix(`/api/indicator${indicator}`, "POST", payload);
    });
  });
  $("#clearIndicators").addEventListener("click", async () => {
    await Promise.all([1, 2, 3].map((i) => awtrix(`/api/indicator${i}`, "POST", { color: "0" })));
  });
}

function renderSettingsForm(values = {}) {
  $("#settingsForm").innerHTML = settingGroups.map((group) => `
    <section class="settings-section">
      <h3>${group.title[state.lang]}</h3>
      ${group.fields.map((field) => renderSettingField(field, values[field.key])).join("")}
    </section>
  `).join("");
}

function renderSettingField(field, value) {
  const label = field.label[state.lang];
  const desc = field.desc[state.lang];
  const hint = field.hint ? `<p>${field.hint}</p>` : "";
  return `
    <div class="setting-card">
      <div>
        <strong>${label}</strong>
        <code>${field.key}</code>
        <p>${desc}</p>
        ${hint}
      </div>
      ${settingInput(field, value)}
    </div>
  `;
}

function settingInput(field, value) {
  const valueAttr = value === undefined || value === null ? "" : String(value);
  if (field.type === "boolean") {
    return booleanChoiceGroup("setting", field.key, value);
  }
  if (field.type === "select" || field.type === "select-number") {
    return `
      <select data-setting="${field.key}" data-type="${field.type}">
        <option value="">-</option>
        ${field.options.map(([optionValue, optionLabel]) => `
          <option value="${optionValue}" ${String(value) === optionValue ? "selected" : ""}>${optionLabel}</option>
        `).join("")}
      </select>
    `;
  }
  if (field.type === "color") {
    return `<input data-setting="${field.key}" data-type="${field.type}" type="color" value="${normalizeColor(value)}" />`;
  }
  if (field.type === "range") {
    return `<input data-setting="${field.key}" data-type="${field.type}" type="range" min="0" max="255" value="${valueAttr || 80}" />`;
  }
  return `<input data-setting="${field.key}" data-type="${field.type}" type="${field.type === "number" ? "number" : "text"}" value="${escapeAttr(valueAttr)}" />`;
}

function booleanChoiceGroup(scope, key, value = "") {
  const attr = scope === "native" ? "data-native-app" : scope === "sound" ? "data-sound-setting" : "data-setting";
  const name = `${scope}-${key}`;
  const current = value === true || value === "true" ? "true" : value === false || value === "false" ? "false" : "";
  const choices = [
    ["", t("unchanged")],
    ["true", t("on")],
    ["false", t("off")]
  ];
  return `
    <span class="choice-group" role="radiogroup" aria-label="${key}">
      ${choices.map(([choiceValue, label]) => `
        <label>
          <input type="radio" name="${name}" ${attr}="${key}" data-type="boolean" value="${choiceValue}" ${current === choiceValue ? "checked" : ""} />
          <span>${label}</span>
        </label>
      `).join("")}
    </span>
  `;
}

function normalizeColor(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return `#${(value & 0xffffff).toString(16).padStart(6, "0")}`;
  }
  if (typeof value === "string" && /^#?[0-9a-f]{6}$/i.test(value)) {
    return value.startsWith("#") ? value : `#${value}`;
  }
  if (Array.isArray(value) && value.length >= 3) {
    return `#${value.slice(0, 3).map((v) => Number(v).toString(16).padStart(2, "0")).join("")}`;
  }
  return "#ffffff";
}

function escapeAttr(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function applySettingsToInputs(data) {
  $$("[data-setting]").forEach((input) => {
    const value = data?.[input.dataset.setting];
    if (value === undefined || value === null) return;
    if (input.type === "radio") {
      input.checked = input.value === String(Boolean(value));
    } else if (input.dataset.type === "color") input.value = normalizeColor(value);
    else input.value = Array.isArray(value) ? value.join(",") : String(value);
  });
}

function collectSettingsPayload() {
  const payload = {};
  $$("[data-setting]").forEach((input) => {
    if (input.type === "radio" && !input.checked) return;
    if (input.value === "") return;
    const key = input.dataset.setting;
    const type = input.dataset.type;
    if (type === "boolean") payload[key] = input.value === "true";
    else if (type === "number" || type === "range" || type === "select-number") payload[key] = Number(input.value);
    else if (type === "rgb") payload[key] = input.value.split(",").map((v) => Number(v.trim())).filter(Number.isFinite);
    else payload[key] = input.value;
  });
  return payload;
}

const nativeAppFields = settingGroups.find((group) => group.key === "native").fields;

function renderNativeApps(values = {}) {
  $("#nativeAppsForm").innerHTML = nativeAppFields.map((field) => {
    return `
      <label class="native-app-tile">
        <span>
          <strong>${field.label[state.lang]}</strong>
          <code>${field.key}</code>
        </span>
        ${booleanChoiceGroup("native", field.key, values[field.key])}
      </label>
    `;
  }).join("");
}

function applyNativeApps(data) {
  $$("[data-native-app]").forEach((input) => {
    const value = data?.[input.dataset.nativeApp];
    if (value !== undefined) input.checked = input.value === String(Boolean(value));
  });
}

function applySoundSettings(data) {
  if (data?.SOUND !== undefined) {
    $$("[data-sound-setting='SOUND']").forEach((input) => {
      input.checked = input.value === String(Boolean(data.SOUND));
    });
  }
  if (data?.VOL !== undefined) $("#soundVolume").value = String(data.VOL);
}

function collectSoundValue() {
  return $("[data-sound-setting='SOUND']:checked")?.value ?? "";
}

function renderSoundChoice(value = "") {
  $("#soundEnabledGroup").innerHTML = booleanChoiceGroup("sound", "SOUND", value);
}

function collectSoundPayload({ forceOn = false } = {}) {
  const payload = { VOL: Number($("#soundVolume").value) };
  const value = collectSoundValue();
  if (forceOn && value === "") payload.SOUND = true;
  else if (value !== "") payload.SOUND = value === "true";
  return payload;
}

function collectNativePayload() {
  const payload = {};
  $$("[data-native-app]").forEach((input) => {
    if (!input.checked || input.value === "") return;
    payload[input.dataset.nativeApp] = input.value === "true";
  });
  return payload;
}

async function loadSettings() {
  const data = await awtrix("/api/settings");
  applySettingsToInputs(data);
  applyNativeApps(data);
  applySoundSettings(data);
  return data;
}

function setupSettings() {
  renderSettingsForm();
  renderNativeApps();
  renderSoundChoice();
  $("#loadSettings").addEventListener("click", loadSettings);
  $("#saveSettings").addEventListener("click", async () => {
    await awtrix("/api/settings", "POST", collectSettingsPayload());
  });
  $("#loadNativeApps").addEventListener("click", loadSettings);
  $("#saveNativeApps").addEventListener("click", async () => {
    await awtrix("/api/settings", "POST", collectNativePayload());
    await refreshLoop();
  });
  $("#loadSoundSettings").addEventListener("click", loadSettings);
  $("#saveSoundSettings").addEventListener("click", async () => {
    await awtrix("/api/settings", "POST", collectSoundPayload());
  });
  $("#testBeep").addEventListener("click", async () => {
    await awtrix("/api/settings", "POST", collectSoundPayload({ forceOn: true }));
    await awtrix("/api/rtttl", "POST", "beep:d=4,o=5,b=120:c6");
  });
}

async function confirmDanger(text) {
  $("#confirmTitle").textContent = t("dangerousTitle");
  $("#confirmText").textContent = `${text} ${t("typeConfirm")}`;
  $("#confirmInput").value = "";
  $("#confirmDialog").showModal();
  const result = await new Promise((resolve) => {
    $("#confirmDialog").addEventListener("close", () => resolve($("#confirmDialog").returnValue), { once: true });
  });
  return result === "confirm" && $("#confirmInput").value === "CONFIRM";
}

function setupActions() {
  const actions = {
    powerOn: () => awtrix("/api/power", "POST", { power: true }),
    powerOff: () => awtrix("/api/power", "POST", { power: false }),
    previousApp: () => awtrix("/api/previousapp", "POST", ""),
    nextApp: () => awtrix("/api/nextapp", "POST", ""),
    sleep30: () => awtrix("/api/sleep", "POST", { sleep: 30 }),
    reboot: () => awtrix("/api/reboot", "POST", ""),
    update: () => awtrix("/api/doupdate", "POST", ""),
    resetSettings: () => awtrix("/api/resetSettings", "POST", ""),
    erase: () => awtrix("/api/erase", "POST", "")
  };

  $$("[data-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      if (button.dataset.danger && !await confirmDanger(t("dangerousText"))) return;
      await actions[button.dataset.action]?.();
    });
  });

  $("#refreshStats").addEventListener("click", refreshStats);
  $("#refreshAll").addEventListener("click", refreshAll);
  $("#refreshPorts").addEventListener("click", loadSerialPorts);
  $("#serialPortSelect").addEventListener("change", (event) => {
    if (event.target.value) $("#ipInput").value = event.target.value;
  });
  $("#refreshLoop").addEventListener("click", refreshLoop);
  $("#loadEffects").addEventListener("click", loadEffects);
  $("#switchButton").addEventListener("click", () => switchApp($("#switchName").value.trim(), { clearTasks: true }));
  $("#langToggle").addEventListener("click", () => {
    state.lang = state.lang === "zh" ? "en" : "zh";
    localStorage.setItem("awtrixLang", state.lang);
    renderLanguage();
  });
}

async function refreshAll() {
  await refreshStats();
  await refreshLoop();
}

function init() {
  renderLanguage();
  setupTabs();
  setupActions();
  setupMessages();
  setupMatrix();
  setupLighting();
  setupSettings();
  loadSerialPorts();
  refreshAll().catch((error) => {
    setStatus("error", "error");
    log({ ok: false, error: error.message });
  });
}

init();
