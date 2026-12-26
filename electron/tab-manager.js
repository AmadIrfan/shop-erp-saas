const { WebContentsView, shell } = require("electron");
const path = require("path");

const MAX_TABS = 5;
const TOP_BAR_HEIGHT = 72;
const COMPACT_BAR_HEIGHT = 40;

function isAuthOrSetupPath(routePath) {
  return routePath.startsWith("/login") || routePath.startsWith("/setup") || routePath.startsWith("/forgot-password");
}

function resolveTitleFromUrl(urlStr) {
  try {
    const pathname = new URL(urlStr).pathname;
    if (pathname === "/" || pathname === "") return { title: "Dashboard", icon: "dashboard", path: "/" };
    if (pathname === "/products") return { title: "Products", icon: "inventory_2", path: "/products" };
    if (pathname.startsWith("/products/")) return { title: "Product Details", icon: "qr_code", path: pathname };
    if (pathname === "/categories") return { title: "Categories", icon: "category", path: "/categories" };
    if (pathname.startsWith("/categories/")) return { title: "Category Details", icon: "folder_open", path: pathname };
    if (pathname === "/system") return { title: "System & Shortcuts", icon: "settings", path: "/system" };
    if (pathname === "/pos") return { title: "New Order (POS)", icon: "point_of_sale", path: "/pos" };
    if (pathname === "/login") return { title: "Sign In", icon: "lock_reset", path: "/login" };
    if (pathname === "/setup") return { title: "Store Setup", icon: "storefront", path: "/setup" };
    return { title: "Workspace", icon: "tab", path: pathname };
  } catch {
    return { title: "Workspace", icon: "tab", path: "/" };
  }
}

function createTabManager(mainWindow, baseUrl) {
  let tabs = [];
  let activeTabId = null;
  let tabSeq = 1;
  let isLocked = false;

  function getNavFlags() {
    const active = tabs.find((t) => t.id === activeTabId);
    if (!active || active.view.webContents.isDestroyed()) {
      return { canGoBack: false, canGoForward: false };
    }
    const nav = active.view.webContents.navigationHistory;
    return { canGoBack: nav.canGoBack(), canGoForward: nav.canGoForward() };
  }

  function broadcast() {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    const payload = tabs.map((t, idx) => ({
      id: t.id, title: t.title, path: t.path, icon: t.icon, pinned: t.pinned, index: idx + 1,
    }));
    mainWindow.webContents.send("tabs-updated", {
      tabs: payload,
      activeTabId,
      maxTabs: MAX_TABS,
      ...getNavFlags(),
    });
  }

  function layoutActiveView() {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    const [width, height] = mainWindow.getContentSize();
    const active = tabs.find((t) => t.id === activeTabId);
    const barHeight = active && isAuthOrSetupPath(active.path) ? COMPACT_BAR_HEIGHT : TOP_BAR_HEIGHT;
    for (const tab of tabs) {
      if (!isLocked && tab.id === activeTabId) {
        tab.view.setBounds({ x: 0, y: barHeight, width, height: Math.max(0, height - barHeight) });
        tab.view.setVisible(true);
      } else {
        tab.view.setVisible(false);
      }
    }
  }

  function attachShortcuts(webContents, isTabView) {
    webContents.on("before-input-event", (event, input) => {
      if (input.type !== "keyDown") return;
      const ctrl = input.control || input.meta;
      const key = input.key.toLowerCase();

      if (ctrl && key === "t") { event.preventDefault(); createTab("/"); return; }
      if (ctrl && key === "w") { event.preventDefault(); closeTab(activeTabId); return; }
      if (ctrl && key === "tab") {
        event.preventDefault();
        const curIdx = tabs.findIndex((t) => t.id === activeTabId);
        const nextIdx = input.shift ? (curIdx - 1 + tabs.length) % tabs.length : (curIdx + 1) % tabs.length;
        if (tabs[nextIdx]) switchTab(tabs[nextIdx].id);
        return;
      }
      if (ctrl && ["1", "2", "3", "4", "5"].includes(key)) {
        event.preventDefault();
        const target = tabs[Number(key) - 1];
        if (target) switchTab(target.id);
        return;
      }
      if (input.key === "F1") { event.preventDefault(); navigateActiveTab("/pos"); return; }
      if (input.key === "F2") { event.preventDefault(); navigateActiveTab("/products"); return; }
      if (input.key === "F3") { event.preventDefault(); navigateActiveTab("/categories"); return; }
      if (input.key === "F9" || (ctrl && key === "/")) { event.preventDefault(); navigateActiveTab("/system"); return; }
      if (ctrl && key === "l") { event.preventDefault(); mainWindow.webContents.send("app-lock-requested"); return; }
      if (input.alt && input.key === "ArrowLeft") { event.preventDefault(); goBack(); return; }
      if (input.alt && input.key === "ArrowRight") { event.preventDefault(); goForward(); return; }
      if (input.key === "F5" || (ctrl && key === "r")) {
        event.preventDefault();
        const active = tabs.find((t) => t.id === activeTabId);
        const targetWc = active ? active.view.webContents : webContents;
        if (input.shift) targetWc.reloadIgnoringCache();
        else targetWc.reload();
      }
    });
  }

  function createTab(routePath = "/", pinned = false) {
    if (tabs.length >= MAX_TABS) {
      mainWindow?.webContents.send("tab-limit-reached", { maxTabs: MAX_TABS });
      return { ok: false, maxTabs: MAX_TABS };
    }

    const id = `tab-${tabSeq++}`;
    const meta = resolveTitleFromUrl(`${baseUrl}${routePath}`);
    const view = new WebContentsView({
      webPreferences: {
        preload: path.join(__dirname, "preload.js"),
        contextIsolation: true,
        nodeIntegration: false,
        devTools: process.env.ELECTRON_DEBUG === "1",
      },
    });

    view.webContents.on("will-navigate", (event, navUrl) => {
      try {
        const parsed = new URL(navUrl);
        if (parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
          event.preventDefault();
          shell.openExternal(navUrl);
        }
      } catch {
        event.preventDefault();
      }
    });
    view.webContents.setWindowOpenHandler(({ url }) => {
      shell.openExternal(url);
      return { action: "deny" };
    });

    const syncUrl = (_e, navUrl) => {
      const next = resolveTitleFromUrl(navUrl);
      const tab = tabs.find((t) => t.id === id);
      if (tab) {
        tab.title = next.title;
        tab.icon = next.icon;
        tab.path = next.path;
        if (tab.id === activeTabId) layoutActiveView();
        broadcast();
      }
    };
    view.webContents.on("did-navigate", syncUrl);
    view.webContents.on("did-navigate-in-page", syncUrl);
    attachShortcuts(view.webContents, true);

    mainWindow.contentView.addChildView(view);
    tabs.push({ id, title: meta.title, icon: meta.icon, path: meta.path, pinned, view });
    activeTabId = id;
    layoutActiveView();
    broadcast();
    view.webContents.loadURL(`${baseUrl}${routePath}`);
    return { ok: true, id };
  }

  function switchTab(tabId) {
    if (!tabs.some((t) => t.id === tabId)) return;
    activeTabId = tabId;
    layoutActiveView();
    broadcast();
  }

  function closeTab(tabId) {
    const idx = tabs.findIndex((t) => t.id === tabId);
    if (idx === -1 || tabs[idx].pinned) return;
    const [removed] = tabs.splice(idx, 1);
    mainWindow.contentView.removeChildView(removed.view);
    removed.view.webContents.close();
    if (activeTabId === tabId) {
      activeTabId = (tabs[Math.max(0, idx - 1)] || tabs[0])?.id || null;
    }
    layoutActiveView();
    broadcast();
  }

  function navigateActiveTab(routePath) {
    const active = tabs.find((t) => t.id === activeTabId) || tabs[0];
    if (active) active.view.webContents.loadURL(`${baseUrl}${routePath}`);
  }

  function goBack() {
    const active = tabs.find((t) => t.id === activeTabId);
    if (active?.view.webContents.navigationHistory.canGoBack()) {
      active.view.webContents.navigationHistory.goBack();
    }
  }

  function goForward() {
    const active = tabs.find((t) => t.id === activeTabId);
    if (active?.view.webContents.navigationHistory.canGoForward()) {
      active.view.webContents.navigationHistory.goForward();
    }
  }

  function reloadActiveTab() {
    const active = tabs.find((t) => t.id === activeTabId);
    if (active) active.view.webContents.reload();
  }

  function getTabsState() {
    return {
      tabs: tabs.map((t, idx) => ({ id: t.id, title: t.title, path: t.path, icon: t.icon, pinned: t.pinned, index: idx + 1 })),
      activeTabId,
      maxTabs: MAX_TABS,
      ...getNavFlags(),
    };
  }

  function setLocked(locked) {
    isLocked = Boolean(locked);
    layoutActiveView();
  }

  function getActiveWebContents() {
    const active = tabs.find((t) => t.id === activeTabId) || tabs[0];
    return active?.view?.webContents || mainWindow.webContents;
  }

  attachShortcuts(mainWindow.webContents, false);
  mainWindow.on("resize", layoutActiveView);
  createTab("/", true);

  return { createTab, switchTab, closeTab, navigateActiveTab, goBack, goForward, reloadActiveTab, getTabsState, broadcast, setLocked, getActiveWebContents };
}

module.exports = { createTabManager };
