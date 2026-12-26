export interface ElectronTabItem {
  id: string;
  title: string;
  path: string;
  icon: string;
  pinned?: boolean;
  index: number;
}

export interface ElectronTabsPayload {
  tabs: ElectronTabItem[];
  activeTabId: string | null;
  maxTabs: number;
  canGoBack?: boolean;
  canGoForward?: boolean;
}

export interface ElectronDesktopAPI {
  isDesktop: boolean;
  platform: string;
  version: string;
  minimize: () => void;
  maximize: () => void;
  close: () => void;
  createTab: (path?: string) => Promise<{ ok: boolean; id?: string; maxTabs?: number }>;
  switchTab: (tabId: string) => void;
  closeTab: (tabId: string) => void;
  navigateTab: (path: string) => void;
  goBack: () => void;
  goForward: () => void;
  reloadTab: () => void;
  getTabsState: () => Promise<ElectronTabsPayload>;
  onTabsUpdated: (cb: (data: ElectronTabsPayload) => void) => () => void;
  onTabLimitReached: (cb: (data: { maxTabs: number }) => void) => () => void;
  saveSplashMeta?: (meta: { storeName?: string; appName?: string; branchCode?: string }) => void;
  setAppLocked?: (locked: boolean) => void;
  getPrinters?: () => Promise<Array<{ name: string; displayName: string; isDefault: boolean }>>;
  printSilent?: (opts: { deviceName?: string; copies?: number; silent?: boolean }) => Promise<{ success: boolean; error?: string }>;
  kickCashDrawer?: (deviceName?: string) => Promise<{ success: boolean; error?: string }>;
  onAppLockRequested?: (cb: () => void) => () => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronDesktopAPI;
  }
}

export {};
