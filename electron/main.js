const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const crypto = require("crypto");
const { createAppWindow } = require("./window-manager");
const { createTabManager } = require("./tab-manager");
const { ensureBackendRunning, stopBackendServer } = require("./backend-manager");
const {
  getAvailablePort,
  waitForServer,
  startStandaloneServer,
  stopStandaloneServer,
} = require("./server-manager");

const electronToken = crypto.randomBytes(32).toString("hex");
let mainWindow = null;
let tabManager = null;

async function launchApplication() {
  mainWindow = createAppWindow(electronToken);

  try {
    await ensureBackendRunning(app, 4000);

    const port = await getAvailablePort(3000);
    startStandaloneServer(app, port, electronToken);

    const prodUrl = `http://127.0.0.1:${port}`;
    console.log(`[Electron] Waiting for Next.js standalone server at ${prodUrl}...`);
    await waitForServer(prodUrl);

    tabManager = createTabManager(mainWindow, prodUrl);
    mainWindow.once("ready-to-show", () => {
      mainWindow?.show();
      tabManager?.broadcast();
    });

    console.log(`[Electron] Loading ${prodUrl}/shell...`);
    await mainWindow.loadURL(`${prodUrl}/shell`);
    if (mainWindow && !mainWindow.isVisible()) {
      mainWindow.show();
    }
    tabManager?.broadcast();
  } catch (err) {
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
ipcMain.on("tabs-switch", (_e, tabId) => tabManager?.switchTab(tabId));
ipcMain.on("tabs-close", (_e, tabId) => tabManager?.closeTab(tabId));
ipcMain.on("tabs-navigate", (_e, routePath) => tabManager?.navigateActiveTab(routePath));
ipcMain.on("tabs-go-back", () => tabManager?.goBack());
ipcMain.on("tabs-go-forward", () => tabManager?.goForward());
ipcMain.on("tabs-reload", () => tabManager?.reloadActiveTab());

app.whenReady().then(launchApplication);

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
