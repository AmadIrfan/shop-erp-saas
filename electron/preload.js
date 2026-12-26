const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  isDesktop: true,
  platform: process.platform,
  version: process.versions.electron,
  minimize: () => ipcRenderer.send("window-minimize"),
  maximize: () => ipcRenderer.send("window-maximize"),
  close: () => ipcRenderer.send("window-close"),
  createTab: (path) => ipcRenderer.invoke("tabs-create", path),
  switchTab: (tabId) => ipcRenderer.send("tabs-switch", tabId),
  closeTab: (tabId) => ipcRenderer.send("tabs-close", tabId),
  navigateTab: (path) => ipcRenderer.send("tabs-navigate", path),
  goBack: () => ipcRenderer.send("tabs-go-back"),
  goForward: () => ipcRenderer.send("tabs-go-forward"),
  reloadTab: () => ipcRenderer.send("tabs-reload"),
  getTabsState: () => ipcRenderer.invoke("tabs-get-state"),
  onTabsUpdated: (cb) => {
    const handler = (_e, data) => cb(data);
    ipcRenderer.on("tabs-updated", handler);
    return () => ipcRenderer.removeListener("tabs-updated", handler);
  },
  onTabLimitReached: (cb) => {
    const handler = (_e, data) => cb(data);
    ipcRenderer.on("tab-limit-reached", handler);
    return () => ipcRenderer.removeListener("tab-limit-reached", handler);
  },
  saveSplashMeta: (meta) => ipcRenderer.send("splash-save-meta", meta),
  setAppLocked: (locked) => ipcRenderer.send("app-set-locked", locked),
  getPrinters: () => ipcRenderer.invoke("system-get-printers"),
  printSilent: (opts) => ipcRenderer.invoke("system-print-silent", opts),
  kickCashDrawer: (deviceName) => ipcRenderer.invoke("system-kick-cash-drawer", deviceName),
  onAppLockRequested: (cb) => {
    const handler = () => cb();
    ipcRenderer.on("app-lock-requested", handler);
    return () => ipcRenderer.removeListener("app-lock-requested", handler);
  },
});
