const { BrowserWindow, Menu, shell } = require("electron");
const fs = require("fs");
const path = require("path");

function getSplashFilePath(dataDir) {
  return path.join(dataDir, "store-splash.json");
}

function saveSplashMeta(dataDir, meta) {
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(getSplashFilePath(dataDir), JSON.stringify(meta || {}), "utf8");
  } catch {}
}

function createSplashWindow(dataDir, appVersion) {
  let meta = {};
  try {
    const raw = fs.readFileSync(getSplashFilePath(dataDir), "utf8");
    meta = JSON.parse(raw);
  } catch {}
  const splash = new BrowserWindow({
    width: 440, height: 240, frame: false, resizable: false,
    alwaysOnTop: true, center: true, backgroundColor: "#09090b",
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });
  const params = new URLSearchParams({
    storeName: meta.storeName || meta.appName || "Shop CRM Desktop",
    branchCode: meta.branchCode || "MAIN-01",
    version: appVersion || "1.0.0",
  });
  void splash.loadFile(path.join(__dirname, "splash.html"), { search: params.toString() });
  return splash;
}

function updateSplashStatus(splash, text) {
  if (!splash || splash.isDestroyed()) return;
  void splash.webContents.executeJavaScript(
    `document.getElementById("status-text").textContent = ${JSON.stringify(text)};`
  );
}

function createAppWindow(electronToken) {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    frame: false,
    title: "Shop CRM Desktop",
    backgroundColor: "#09090b",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      devTools: process.env.ELECTRON_DEBUG === "1",
    },
    show: false,
  });

  Menu.setApplicationMenu(null);

  mainWindow.webContents.session.webRequest.onBeforeSendHeaders(
    { urls: ["http://127.0.0.1:*/*", "http://localhost:*/*"] },
    (details, callback) => {
      callback({
        requestHeaders: {
          ...details.requestHeaders,
          "x-shop-electron-token": electronToken,
        },
      });
    }
  );

  mainWindow.webContents.on("will-navigate", (event, navigationUrl) => {
    try {
      const parsed = new URL(navigationUrl);
      if (parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
        event.preventDefault();
        shell.openExternal(navigationUrl);
      }
    } catch {
      event.preventDefault();
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  return mainWindow;
}

module.exports = { createAppWindow, createSplashWindow, saveSplashMeta, updateSplashStatus };
