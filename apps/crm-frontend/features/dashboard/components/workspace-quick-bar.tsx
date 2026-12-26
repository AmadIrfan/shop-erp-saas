"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { useOptionalShortcutsContext } from "@/features/shortcuts/context/shortcuts-context";
import { ROUTES } from "@/lib/routes";

export interface WorkspaceQuickBarProps {
  canGoBack?: boolean;
  canGoForward?: boolean;
}

export function WorkspaceQuickBar({ canGoBack = false, canGoForward = false }: WorkspaceQuickBarProps) {
  const shortcutsCtx = useOptionalShortcutsContext();
  const getShortcutKey = (code: string) => shortcutsCtx?.getShortcutKey(code) || "";

  const navItems = [
    { label: "Dashboard", hotkey: "Home", path: ROUTES.HOME, icon: "dashboard" },
    { label: "POS", hotkey: getShortcutKey("NAV_POS"), path: ROUTES.POS, icon: "point_of_sale" },
    { label: "Collection", hotkey: getShortcutKey("NAV_FULFILLMENT"), path: ROUTES.FULFILLMENT, icon: "local_shipping" },
    { label: "Orders", hotkey: getShortcutKey("NAV_ORDERS"), path: ROUTES.ORDERS, icon: "receipt_long" },
    { label: "Products", hotkey: getShortcutKey("NAV_PRODUCTS"), path: ROUTES.PRODUCTS, icon: "inventory_2" },
    { label: "Categories", hotkey: getShortcutKey("NAV_CATEGORIES"), path: ROUTES.CATEGORIES, icon: "category" },
    { label: "Units", hotkey: getShortcutKey("NAV_UNITS"), path: ROUTES.UNITS, icon: "straighten" },
    { label: "Stores", hotkey: getShortcutKey("NAV_STORES"), path: ROUTES.STORES, icon: "storefront" },
    { label: "Settings", hotkey: getShortcutKey("NAV_SETTINGS"), path: ROUTES.SETTINGS, icon: "settings" },
    { label: "Shortcuts", hotkey: getShortcutKey("NAV_SHORTCUTS"), path: ROUTES.SHORTCUTS, icon: "keyboard" },
    { label: "System", hotkey: getShortcutKey("NAV_SYSTEM"), path: ROUTES.SYSTEM, icon: "dns" },
  ];

  return (
    <div className="h-8 flex items-center gap-1.5 px-2 bg-card/90 overflow-x-auto no-scrollbar">
      <div className="flex items-center gap-0.5 pr-1.5 border-r border-border shrink-0">
        <Button type="button" variant="ghost" size="icon" disabled={!canGoBack} onClick={() => window.electronAPI?.goBack()} title="Back (Alt+Left)">
          <GoogleIcon name="arrow_back" className="text-xs" />
        </Button>
        <Button type="button" variant="ghost" size="icon" disabled={!canGoForward} onClick={() => window.electronAPI?.goForward()} title="Forward (Alt+Right)">
          <GoogleIcon name="arrow_forward" className="text-xs" />
        </Button>
        <Button type="button" variant="ghost" size="icon" onClick={() => window.electronAPI?.reloadTab()} title="Reload Tab (F5)">
          <GoogleIcon name="refresh" className="text-xs" />
        </Button>
      </div>

      <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mr-1 shrink-0">
        Quick Launch:
      </span>
      {navItems.map((sc) => (
        <Button
          key={sc.path}
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => window.electronAPI?.navigateTab(sc.path)}
          className="h-6 px-2 text-[11px] gap-1.5 shrink-0"
        >
          <DynamicIcon name={sc.icon} className="text-xs text-primary" />
          <span>{sc.label}</span>
          {sc.hotkey && (
            <kbd className="px-1 py-0 text-[9px] font-mono rounded-sm bg-muted border border-border">
              {sc.hotkey}
            </kbd>
          )}
        </Button>
      ))}
    </div>
  );
}
