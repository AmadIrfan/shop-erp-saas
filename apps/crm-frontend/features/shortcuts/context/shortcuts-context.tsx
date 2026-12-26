"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/routes";
import {
  updateKeyboardShortcutAction,
  resetKeyboardShortcutsAction,
} from "../actions";
import type { KeyboardShortcutItem, ShortcutsContextValue } from "../types";

const NAV_ROUTE_MAP: Record<string, string> = {
  NAV_POS: ROUTES.POS,
  NAV_FULFILLMENT: ROUTES.FULFILLMENT,
  NAV_ORDERS: ROUTES.ORDERS,
  NAV_PRODUCTS: ROUTES.PRODUCTS,
  NAV_LOW_STOCK: ROUTES.LOW_STOCK,
  NAV_REPORTS: ROUTES.REPORTS,
  NAV_CUSTOMERS: ROUTES.CUSTOMERS,
  NAV_SUPPLIERS: ROUTES.SUPPLIERS,
  NAV_PURCHASES: ROUTES.PURCHASES,
  NAV_CATEGORIES: ROUTES.CATEGORIES,
  NAV_UNITS: ROUTES.UNITS,
  NAV_STORES: ROUTES.STORES,
  NAV_SETTINGS: ROUTES.SETTINGS,
  NAV_SETTINGS_TAXES: ROUTES.SETTINGS_TAXES,
  NAV_SETTINGS_PAYMENTS: ROUTES.SETTINGS_PAYMENTS,
  NAV_SETTINGS_TEMPLATES: ROUTES.SETTINGS_TEMPLATES,
  NAV_SETTINGS_BACKUPS: ROUTES.SETTINGS_BACKUPS,
  NAV_SYSTEM: ROUTES.SYSTEM,
  NAV_SHORTCUTS: ROUTES.SHORTCUTS,
};

export function matchesCombo(e: KeyboardEvent, combo: string): boolean {
  const parts = combo.split("+").map((p) => p.trim().toLowerCase());
  const key = parts[parts.length - 1];
  const needCtrl = parts.includes("ctrl");
  const needAlt = parts.includes("alt");
  const needShift = parts.includes("shift");
  if ((e.ctrlKey || e.metaKey) !== needCtrl) return false;
  if (e.altKey !== needAlt) return false;
  if (e.shiftKey !== needShift) return false;
  return e.key.toLowerCase() === key;
}

const ShortcutsContext = createContext<ShortcutsContextValue | null>(null);

interface ShortcutsProviderState {
  shortcuts: KeyboardShortcutItem[];
  isLoading: boolean;
  isDialogOpen: boolean;
}

export function ShortcutsProvider({
  children,
  initialShortcuts = [],
}: {
  children: React.ReactNode;
  initialShortcuts?: KeyboardShortcutItem[];
}) {
  const router = useRouter();
  const [state, setState] = useState<ShortcutsProviderState>({
    shortcuts: initialShortcuts,
    isLoading: false,
    isDialogOpen: false,
  });

  const openShortcutsDialog = useCallback(() => {
    setState((prev) => ({ ...prev, isDialogOpen: true }));
  }, []);

  const closeShortcutsDialog = useCallback(() => {
    setState((prev) => ({ ...prev, isDialogOpen: false }));
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const inInput = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && (e.key === "/" || e.key === "?")) {
        e.preventDefault();
        setState((prev) => ({ ...prev, isDialogOpen: !prev.isDialogOpen }));
        return;
      }
      if (inInput) return;
      for (const sc of state.shortcuts) {
        if (!sc.isEnabled) continue;
        if (!matchesCombo(e, sc.keyCombination)) continue;
        const route = NAV_ROUTE_MAP[sc.actionCode];
        if (route) {
          e.preventDefault();
          router.push(route);
          return;
        }
        if (sc.actionCode === "TAB_NEW" && window.electronAPI?.createTab) {
          e.preventDefault();
          void window.electronAPI.createTab();
          return;
        }
        if (sc.actionCode === "TAB_CLOSE" && window.electronAPI?.getTabsState) {
          e.preventDefault();
          void window.electronAPI.getTabsState().then((d) => {
            if (d.activeTabId) window.electronAPI?.closeTab(d.activeTabId);
          });
          return;
        }
        if (sc.actionCode.startsWith("TAB_SWITCH_") && window.electronAPI?.getTabsState) {
          const idx = Number(sc.actionCode.replace("TAB_SWITCH_", "")) - 1;
          e.preventDefault();
          void window.electronAPI.getTabsState().then((d) => {
            const targetTab = d.tabs[idx];
            if (targetTab) window.electronAPI?.switchTab(targetTab.id);
          });
          return;
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [state.shortcuts, router]);

  const getShortcutKey = useCallback(
    (actionCode: string): string => {
      const match = state.shortcuts.find(
        (s) => s.actionCode === actionCode && s.isEnabled
      );
      return match ? match.keyCombination : "";
    },
    [state.shortcuts]
  );

  const updateShortcut = useCallback(
    async (
      id: string,
      updates: { keyCombination?: string; isEnabled?: boolean }
    ): Promise<boolean> => {
      const res = await updateKeyboardShortcutAction(id, updates);
      if (res.success && res.data) {
        setState((prev) => ({
          ...prev,
          shortcuts: prev.shortcuts.map((s) => (s.id === id ? res.data! : s)),
        }));
        return true;
      }
      return false;
    },
    []
  );

  const resetShortcuts = useCallback(async (): Promise<boolean> => {
    const res = await resetKeyboardShortcutsAction();
    if (res.success && res.data) {
      setState((prev) => ({ ...prev, shortcuts: res.data! }));
      return true;
    }
    return false;
  }, []);

  return (
    <ShortcutsContext.Provider
      value={{
        shortcuts: state.shortcuts,
        isLoading: state.isLoading,
        isDialogOpen: state.isDialogOpen,
        openShortcutsDialog,
        closeShortcutsDialog,
        getShortcutKey,
        updateShortcut,
        resetShortcuts,
      }}
    >
      {children}
    </ShortcutsContext.Provider>
  );
}

export function useShortcutsContext(): ShortcutsContextValue {
  const ctx = useContext(ShortcutsContext);
  if (!ctx) {
    throw new Error("useShortcutsContext must be used within a ShortcutsProvider");
  }
  return ctx;
}

export function useOptionalShortcutsContext(): ShortcutsContextValue | null {
  return useContext(ShortcutsContext);
}
