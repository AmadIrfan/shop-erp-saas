"use client";

import * as React from "react";
import { toast } from "sonner";
import { ThemeToggle } from "@shops/crm-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PosLockOverlay } from "@/features/auth/components/pos-lock-overlay";
import { ROUTES } from "@/lib/routes";
import { WorkspaceQuickBar } from "./workspace-quick-bar";
import { WindowControls } from "./window-controls";
import type { StoreMetadataSummary } from "../types";
import type { AuthUserSession } from "@/features/auth/types";
import type { ElectronTabsPayload } from "@/types/electron";

export interface WorkspaceTabBarProps {
  store: StoreMetadataSummary | null;
  session: AuthUserSession | null;
}

const DRAG_STYLE = { WebkitAppRegion: "drag" } as React.CSSProperties;
const NO_DRAG_STYLE = { WebkitAppRegion: "no-drag" } as React.CSSProperties;

const INITIAL_TAB_BAR_STATE: ElectronTabsPayload = {
  tabs: [{ id: "tab-1", title: "Dashboard", path: ROUTES.HOME, icon: "dashboard", pinned: true, index: 1 }],
  activeTabId: "tab-1",
  maxTabs: 5,
};

export function WorkspaceTabBar({ store, session }: WorkspaceTabBarProps) {
  const [state, setState] = React.useState<ElectronTabsPayload & { isLocked?: boolean }>(INITIAL_TAB_BAR_STATE);

  React.useEffect(() => {
    const api = window.electronAPI;
    if (!api?.getTabsState) return;
    api.saveSplashMeta?.({ storeName: store?.storeName, appName: store?.appName, branchCode: store?.branchCode });
    api.getTabsState().then((data) => {
      if (data?.tabs?.length) setState((p) => ({ ...p, ...data }));
    });
    const unsubTabs = api.onTabsUpdated((data) => setState((p) => ({ ...p, ...data })));
    const unsubLimit = api.onTabLimitReached(({ maxTabs }) => {
      toast.info(`Maximum ${maxTabs} Chromium tabs allowed.`);
    });
    const unsubLock = api.onAppLockRequested?.(() => {
      api.setAppLocked?.(true);
      setState((p) => ({ ...p, isLocked: true }));
    });
    return () => {
      unsubTabs();
      unsubLimit();
      unsubLock?.();
    };
  }, [store?.storeName, store?.appName, store?.branchCode]);

  const lockApp = () => {
    window.electronAPI?.setAppLocked?.(true);
    setState((p) => ({ ...p, isLocked: true }));
  };

  const unlockApp = () => {
    window.electronAPI?.setAppLocked?.(false);
    setState((p) => ({ ...p, isLocked: false }));
  };

  const atTabLimit = state.tabs.length >= state.maxTabs;
  const activePath = state.tabs.find((t) => t.id === state.activeTabId)?.path || ROUTES.HOME;
  const isAuthOrSetup = activePath.startsWith("/login") || activePath.startsWith("/setup") || activePath.startsWith("/forgot-password");

  return (
    <header className="border-b border-border bg-card select-none shrink-0 z-30">
      {/* Row 1: Frameless Electron Multi-Tab Strip (Max 5 WebContentsView instances) */}
      <div
        style={DRAG_STYLE}
        className="h-10 flex items-center justify-between px-2 gap-2 bg-muted/40 border-b border-border/60"
      >
        <div style={NO_DRAG_STYLE} className="flex items-center gap-1 min-w-0 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold text-foreground shrink-0">
            <GoogleIcon name="storefront" className="text-sm text-primary" />
            <span className="truncate max-w-[120px] hidden sm:inline">
              {store?.storeName || store?.appName || "Shop POS"}
            </span>
          </div>

          {!isAuthOrSetup && state.tabs.map((tab) => {
            const isActive = tab.id === state.activeTabId;
            return (
              <div
                key={tab.id}
                onClick={() => window.electronAPI?.switchTab(tab.id)}
                className={`group flex items-center gap-1.5 h-7 px-2 rounded-t-md border text-xs cursor-pointer transition-colors shrink-0 ${
                  isActive
                    ? "bg-card border-border border-b-card text-foreground font-semibold"
                    : "bg-transparent border-transparent text-muted-foreground hover:bg-card/60 hover:text-foreground"
                }`}
                title={`${tab.title} (Ctrl+${tab.index})`}
              >
                <GoogleIcon name={tab.icon} className={`text-xs ${isActive ? "text-primary" : ""}`} />
                <span className="truncate max-w-[115px]">{tab.title}</span>
                <kbd className="text-[9px] font-mono text-muted-foreground/70 hidden md:inline">
                  ^{tab.index}
                </kbd>
                {!tab.pinned && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.electronAPI?.closeTab(tab.id);
                    }}
                    className="h-5 w-5"
                    title="Close tab (Ctrl+W)"
                  >
                    <GoogleIcon name="close" className="text-[11px]" />
                  </Button>
                )}
              </div>
            );
          })}

          {!isAuthOrSetup && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={atTabLimit}
              onClick={() => window.electronAPI?.createTab(ROUTES.HOME)}
              className="h-7 w-7 text-muted-foreground hover:text-foreground shrink-0 disabled:opacity-40"
              title={atTabLimit ? `Max ${state.maxTabs} tabs open` : "New Chromium Tab (Ctrl+T)"}
            >
              <GoogleIcon name="add" className="text-sm" />
            </Button>
          )}
        </div>

        <div style={NO_DRAG_STYLE} className="flex items-center gap-1.5 shrink-0">
          {!isAuthOrSetup && (
            <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0 border-border text-muted-foreground hidden md:inline-flex">
              {store?.currencyCode || "PKR"}
            </Badge>
          )}

          <ThemeToggle showLabel className="h-7 text-xs px-2 gap-1" />

          {!isAuthOrSetup && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.electronAPI?.navigateTab(ROUTES.SYSTEM)}
              className="h-7 text-xs px-2 gap-1 text-muted-foreground hover:text-foreground hidden sm:flex"
              title="System & Shortcuts (F9 / Ctrl+/)"
            >
              <GoogleIcon name="keyboard" className="text-xs" />
              <span className="text-[10px] font-mono">F9</span>
            </Button>
          )}

          {!isAuthOrSetup && (
            <div className="flex items-center gap-1 pl-1.5 border-l border-border text-xs">
              <span className="font-medium text-foreground hidden lg:inline text-xs truncate max-w-[100px]">
                {session?.name || "Cashier"}
              </span>
              {session && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={lockApp}
                  className="h-7 text-xs px-2 gap-1 text-muted-foreground hover:text-primary"
                  title="Lock App with POS PIN (Ctrl+L)"
                >
                  <GoogleIcon name="lock" className="text-xs" />
                  <span className="hidden md:inline">Lock</span>
                  <kbd className="text-[10px] font-mono opacity-80">Ctrl+L</kbd>
                </Button>
              )}
            </div>
          )}

          <WindowControls />
        </div>
      </div>

      {/* Row 2: Back/Forward/Reload + Quick Action Shortcuts Bar */}
      {!isAuthOrSetup && <WorkspaceQuickBar canGoBack={state.canGoBack} canGoForward={state.canGoForward} />}
      {state.isLocked && session && (
        <PosLockOverlay
          storeName={store?.storeName || store?.appName || "Shop POS"}
          branchCode={store?.branchCode}
          userId={session.id}
          userName={session.name}
          onUnlock={unlockApp}
        />
      )}
    </header>
  );
}
