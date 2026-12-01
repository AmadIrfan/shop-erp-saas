"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROUTES } from "@/lib/routes";

export interface WorkspaceTab {
  id: string;
  title: string;
  path: string;
  icon: string;
  pinned?: boolean;
}

interface WorkspaceTabsState {
  tabs: WorkspaceTab[];
  activeTabId: string;
}

interface WorkspaceTabsContextValue {
  tabs: WorkspaceTab[];
  activeTabId: string;
  openTab: (path: string, title?: string, icon?: string) => void;
  createNewTab: () => void;
  closeTab: (id: string) => void;
  switchTab: (id: string) => void;
}

const WorkspaceTabsContext = React.createContext<WorkspaceTabsContextValue | null>(null);

const HOME_TAB: WorkspaceTab = {
  id: "tab-home",
  title: "Dashboard",
  path: ROUTES.HOME,
  icon: "dashboard",
  pinned: true,
};

function resolveTabMeta(pathname: string): { title: string; icon: string } {
  if (pathname === ROUTES.HOME || pathname === "") return { title: "Dashboard", icon: "dashboard" };
  if (pathname === ROUTES.PRODUCTS) return { title: "Products", icon: "inventory_2" };
  if (pathname.startsWith("/products/")) return { title: "Product Details", icon: "qr_code" };
  if (pathname === ROUTES.CATEGORIES) return { title: "Categories", icon: "category" };
  if (pathname.startsWith("/categories/")) return { title: "Category Details", icon: "folder_open" };
  if (pathname === ROUTES.UNITS) return { title: "Stock Units", icon: "straighten" };
  if (pathname === ROUTES.STORES) return { title: "Stores", icon: "storefront" };
  if (pathname === ROUTES.SETTINGS) return { title: "Settings", icon: "settings" };
  if (pathname === ROUTES.SHORTCUTS) return { title: "Shortcuts", icon: "keyboard" };
  if (pathname === ROUTES.SYSTEM) return { title: "System", icon: "dns" };
  if (pathname === "/pos") return { title: "POS Terminal", icon: "point_of_sale" };
  if (pathname === ROUTES.FULFILLMENT) return { title: "Collection", icon: "local_shipping" };
  if (pathname === ROUTES.ORDERS) return { title: "Orders", icon: "receipt_long" };
  return { title: "Workspace", icon: "tab" };
}

export function WorkspaceTabsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [state, setState] = React.useState<WorkspaceTabsState>({
    tabs: [HOME_TAB],
    activeTabId: HOME_TAB.id,
  });

  const tabs = React.useMemo(() => {
    if (state.tabs.some((t) => t.path === pathname)) return state.tabs;
    const meta = resolveTabMeta(pathname);
    return [...state.tabs, { id: `tab-${pathname}`, title: meta.title, path: pathname, icon: meta.icon }];
  }, [state.tabs, pathname]);

  const activeTabId = React.useMemo(() => {
    const active = tabs.find((t) => t.id === state.activeTabId);
    if (active && active.path === pathname) return active.id;
    return tabs.find((t) => t.path === pathname)?.id || HOME_TAB.id;
  }, [tabs, state.activeTabId, pathname]);

  const createNewTab = React.useCallback(() => {
    const newId = `tab-${crypto.randomUUID()}`;
    setState((prev) => ({
      tabs: [...prev.tabs, { id: newId, title: "New Tab", path: ROUTES.HOME, icon: "tab" }],
      activeTabId: newId,
    }));
    if (pathname !== ROUTES.HOME) router.push(ROUTES.HOME);
  }, [pathname, router]);

  const openTab = React.useCallback(
    (path: string, title?: string, icon?: string) => {
      const meta = resolveTabMeta(path);
      setState((prev) => {
        const existing = prev.tabs.find((t) => t.path === path && t.title !== "New Tab");
        if (existing) return { ...prev, activeTabId: existing.id };
        const newId = `tab-${path}-${prev.tabs.length}`;
        return {
          tabs: [...prev.tabs, { id: newId, title: title || meta.title, path, icon: icon || meta.icon }],
          activeTabId: newId,
        };
      });
      if (pathname !== path) router.push(path);
    },
    [pathname, router]
  );

  const switchTab = React.useCallback(
    (id: string) => {
      const target = tabs.find((t) => t.id === id);
      if (!target) return;
      setState((prev) => ({ ...prev, activeTabId: id }));
      if (pathname !== target.path) router.push(target.path);
    },
    [tabs, pathname, router]
  );

  const closeTab = React.useCallback(
    (id: string) => {
      const target = tabs.find((t) => t.id === id);
      if (!target || target.pinned) return;

      const remaining = tabs.filter((t) => t.id !== id);
      const nextTabs = remaining.length > 0 ? remaining : [HOME_TAB];
      const fallback = nextTabs[nextTabs.length - 1] || HOME_TAB;

      setState({
        tabs: nextTabs,
        activeTabId: activeTabId === id ? fallback.id : activeTabId,
      });

      if (activeTabId === id && pathname !== fallback.path) {
        router.push(fallback.path);
      }
    },
    [tabs, activeTabId, pathname, router]
  );

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "w") {
        e.preventDefault();
        closeTab(activeTabId);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "t") {
        e.preventDefault();
        createNewTab();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTabId, closeTab, createNewTab]);

  const value = React.useMemo(
    () => ({ tabs, activeTabId, openTab, createNewTab, closeTab, switchTab }),
    [tabs, activeTabId, openTab, createNewTab, closeTab, switchTab]
  );

  return <WorkspaceTabsContext.Provider value={value}>{children}</WorkspaceTabsContext.Provider>;
}

export function useWorkspaceTabs() {
  const ctx = React.useContext(WorkspaceTabsContext);
  if (!ctx) throw new Error("useWorkspaceTabs must be used within WorkspaceTabsProvider");
  return ctx;
}
