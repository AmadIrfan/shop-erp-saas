"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { signOutAction } from "@/features/auth/actions";
import { useLiveShiftClock } from "../hooks/use-live-shift-clock";
import { useShortcutsContext } from "@/features/shortcuts";
import { ROUTES } from "@/lib/routes";
import { SIDEBAR_NAV_ITEMS } from "../constants";
import type { StoreMetadataSummary } from "../types";
import type { AuthUserSession } from "@/features/auth/types";

export interface AppSidebarProps {
  store: StoreMetadataSummary | null;
  session: AuthUserSession | null;
}

const subscribe = (callback: () => void) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};
const getSnapshot = () => (typeof window !== "undefined" ? localStorage.getItem("shop_pos_sidebar_collapsed") === "true" : false);
const getServerSnapshot = () => false;

export function AppSidebar({ store, session }: AppSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const timeString = useLiveShiftClock();
  const { openShortcutsDialog } = useShortcutsContext();
  const collapsed = React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const handleToggleCollapse = React.useCallback(() => {
    const current = localStorage.getItem("shop_pos_sidebar_collapsed") === "true";
    localStorage.setItem("shop_pos_sidebar_collapsed", String(!current));
    window.dispatchEvent(new Event("storage"));
  }, []);

  const handleSignOut = React.useCallback(async () => {
    await apiClient.execute(() => signOutAction(), {
      loadingMessage: "Signing out...", successMessage: "Signed out successfully", toastId: "sidebar-signout-toast",
    });
    router.push(ROUTES.LOGIN);
  }, [router]);



  return (
    <aside
      className={`h-screen border-r border-border bg-card/95 flex flex-col justify-between shrink-0 transition-all duration-200 select-none z-30 ${
        collapsed ? "w-14" : "w-56"
      }`}
    >
      <div className="flex flex-col">
        {/* 1. Store Identity Header */}
        <div className="h-11 border-b border-border flex items-center justify-between px-2.5 gap-2">
          <Link href={ROUTES.HOME} className="flex items-center gap-2 min-w-0">
            <div className="h-7 w-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center shrink-0">
              <GoogleIcon name="storefront" className="text-base" />
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-foreground truncate leading-none">
                  {store?.storeName || "Shop POS"}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground truncate mt-0.5">
                  {store?.branchCode || "MAIN-01"}
                </span>
              </div>
            )}
          </Link>

          <Button
            type="button" variant="ghost" size="sm" onClick={handleToggleCollapse}
            className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground shrink-0"
            title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            <GoogleIcon name={collapsed ? "chevron_right" : "chevron_left"} className="text-xs" />
          </Button>
        </div>

        {/* 2. Hero POS Action */}
        <div className="p-1.5 border-b border-border/60">
          <Link href="/pos">
            <Button
              type="button"
              className={`w-full h-8 text-xs font-semibold gap-2 justify-center rounded-md ${
                collapsed ? "px-0" : "px-2.5"
              }`}
              title="Launch POS Terminal (F1)"
            >
              <GoogleIcon name="point_of_sale" className="text-sm shrink-0" />
              {!collapsed && (
                <div className="flex items-center justify-between w-full">
                  <span>Launch POS</span>
                  <Badge variant="outline" className="text-[9px] font-mono py-0 px-1 border-white/30 text-white">
                    F1
                  </Badge>
                </div>
              )}
            </Button>
          </Link>
        </div>

        {/* 3. Navigation Links */}
        <nav className="p-1.5 space-y-0.5">
          {SIDEBAR_NAV_ITEMS.map((item) => {
            const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href.split("?")[0]);
            return (
              <Link key={item.label} href={item.href}>
                <div
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    isActive ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  }`}
                  title={item.label}
                >
                  <DynamicIcon name={item.icon} className={`text-base shrink-0 ${isActive ? "text-primary" : ""}`} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* 4. Bottom Utilities */}
      <div className="p-2 border-t border-border flex flex-col gap-1 bg-muted/20">
        {!collapsed && timeString && (
          <div className="flex items-center justify-between px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
            <span className="flex items-center gap-1">
              <GoogleIcon name="schedule" className="text-[11px] text-primary" />
              <span>Shift Time</span>
            </span>
            <span className="font-semibold text-foreground">{timeString}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-1 pt-0.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="h-6 w-6 rounded-sm bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <GoogleIcon name="shield_person" className="text-xs" />
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-[11px] font-bold text-foreground truncate leading-none">
                  {session?.name || "Cashier"}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-mono mt-0.5">
                  {session?.role || "OWNER"}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-0.5">
            <Button
              type="button" variant="ghost" size="sm" onClick={openShortcutsDialog}
              className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
              title="Keyboard Shortcuts (Ctrl+/)"
            >
              <GoogleIcon name="keyboard" className="text-xs" />
            </Button>
            <Button
              type="button" variant="ghost" size="sm" onClick={handleSignOut}
              className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
              title="Sign Out"
            >
              <GoogleIcon name="logout" className="text-xs" />
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
