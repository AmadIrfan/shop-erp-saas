const { app, ipcMain, dialog, powerMonitor } = require("electron");
const crypto = require("crypto");
const { createAppWindow, createSplashWindow, saveSplashMeta, updateSplashStatus } = require("./window-manager");
const { createTabManager } = require("./tab-manager");
const { printSilent, kickCashDrawer } = require("./printer-manager");
const { ensureBackendRunning, stopBackendServer } = require("./backend-manager");
const {
  getAvailablePort,
  waitForServer,
  startStandaloneServer,
  stopStandaloneServer,
} = require("./server-manager");

const electronToken = crypto.randomBytes(32).toString("hex");
let mainWindow = null;
let splashWindow = null;
let tabManager = null;

async function launchApplication() {
  const dataDir = process.env.APP_DATA_DIR || app.getPath("userData");
  splashWindow = createSplashWindow(dataDir, app.getVersion());
  mainWindow = createAppWindow(electronToken);

  try {
    updateSplashStatus(splashWindow, "Starting PostgreSQL & Backend API...");
    await ensureBackendRunning(app, 4000);

    updateSplashStatus(splashWindow, "Starting desktop interface...");
    const port = await getAvailablePort(3000);
    startStandaloneServer(app, port, electronToken);

    const prodUrl = `http://127.0.0.1:${port}`;
    console.log(`[Electron] Waiting for Next.js standalone server at ${prodUrl}...`);
    await waitForServer(prodUrl);

    tabManager = createTabManager(mainWindow, prodUrl);
    mainWindow.once("ready-to-show", () => {
      if (splashWindow && !splashWindow.isDestroyed()) splashWindow.close();
      splashWindow = null;
      mainWindow?.show();
      tabManager?.broadcast();
    });

    console.log(`[Electron] Loading ${prodUrl}/shell...`);
    await mainWindow.loadURL(`${prodUrl}/shell`);
    if (splashWindow && !splashWindow.isDestroyed()) splashWindow.close();
    splashWindow = null;
    if (mainWindow && !mainWindow.isVisible()) {
      mainWindow.show();
    }
    tabManager?.broadcast();
  } catch (err) {
    if (splashWindow && !splashWindow.isDestroyed()) splashWindow.close();
    splashWindow = null;
    console.error("[Electron] Startup error:", err);
    dialog.showErrorBox(
      "Shop CRM - Startup Error",
      `Failed to launch desktop application:\n\n${err.message || String(err)}`
    );
    app.quit();
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
    tabManager = null;
  });
}

ipcMain.on("window-minimize", () => mainWindow?.minimize());
ipcMain.on("window-maximize", () => {
  if (!mainWindow) return;
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
});
ipcMain.on("window-close", () => mainWindow?.close());

ipcMain.handle("tabs-create", (_e, routePath) => tabManager?.createTab(routePath || "/"));
ipcMain.handle("tabs-get-state", () => tabManager?.getTabsState());
ipcMain.handle("system-get-printers", async () => {
  try {
    if (!mainWindow || mainWindow.isDestroyed()) return [];
    const list = await mainWindow.webContents.getPrintersAsync();
    return list.map((p) => ({ name: p.name, displayName: p.displayName || p.name, isDefault: Boolean(p.isDefault) }));
  } catch {
    return [];
  }
});
ipcMain.handle("system-print-silent", (_e, opts) => printSilent(tabManager, mainWindow, opts));
ipcMain.handle("system-kick-cash-drawer", (_e, deviceName) => kickCashDrawer(deviceName));
ipcMain.on("tabs-switch", (_e, tabId) => tabManager?.switchTab(tabId));
ipcMain.on("tabs-close", (_e, tabId) => tabManager?.closeTab(tabId));
ipcMain.on("tabs-navigate", (_e, routePath) => tabManager?.navigateActiveTab(routePath));
ipcMain.on("tabs-go-back", () => tabManager?.goBack());
ipcMain.on("tabs-go-forward", () => tabManager?.goForward());
ipcMain.on("tabs-reload", () => tabManager?.reloadActiveTab());
ipcMain.on("app-set-locked", (_e, locked) => tabManager?.setLocked(locked));
ipcMain.on("splash-save-meta", (_e, meta) => {
  const dataDir = process.env.APP_DATA_DIR || app.getPath("userData");
  saveSplashMeta(dataDir, meta);
});

app.whenReady().then(() => {
  powerMonitor.on("suspend", () => mainWindow?.webContents.send("app-lock-requested"));
  powerMonitor.on("lock-screen", () => mainWindow?.webContents.send("app-lock-requested"));
  void launchApplication();
});

app.on("window-all-closed", () => {
  stopStandaloneServer();
  stopBackendServer();
  if (process.platform !== "darwin") app.quit();
});

app.on("quit", () => {
  stopStandaloneServer();
  stopBackendServer();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) launchApplication();
});
