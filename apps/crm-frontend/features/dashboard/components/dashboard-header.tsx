"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AppIcon } from "@/components/ui/app-icon";
import { apiClient } from "@/lib/api-client";
import { signOutAction } from "@/features/auth/actions";
import { ROUTES } from "@/lib/routes";
import { useLiveShiftClock } from "../hooks/use-live-shift-clock";
import { useShortcutsContext } from "@/features/shortcuts";
import { DASHBOARD_LABELS } from "../constants";
import type { StoreMetadataSummary } from "../types";
import type { AuthUserSession } from "@/features/auth/types";

export interface DashboardHeaderProps {
  store: StoreMetadataSummary | null;
  session: AuthUserSession | null;
  timeString?: string;
  onLaunchPos?: () => void;
  onSignOut?: () => void;
}

export function DashboardHeader({
  store,
  session,
  timeString: propTimeString,
  onLaunchPos: propOnLaunchPos,
  onSignOut: propOnSignOut,
}: DashboardHeaderProps) {
  const router = useRouter();
  const { openShortcutsDialog } = useShortcutsContext();
  const hookTimeString = useLiveShiftClock();
  const timeString = propTimeString || hookTimeString;

  const handleLaunchPos = React.useCallback(() => {
    if (propOnLaunchPos) {
      propOnLaunchPos();
    } else {
      router.push("/pos");
    }
  }, [propOnLaunchPos, router]);

  const handleSignOut = React.useCallback(async () => {
    if (propOnSignOut) {
      propOnSignOut();
    } else {
      await apiClient.execute(() => signOutAction(), {
        loadingMessage: "Signing out...",
        successMessage: "Signed out successfully",
        toastId: "dashboard-signout-toast",
      });
      router.push(ROUTES.LOGIN);
    }
  }, [propOnSignOut, router]);

  return (
    <header className="border-b border-border bg-card/90 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 py-2.5">
      <div className="w-full flex items-center justify-between gap-4">
        {/* Left: Store Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-md bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-xs">
            <AppIcon name="storefront" className="text-xl" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base font-bold text-foreground tracking-tight truncate leading-none">
                {store?.storeName || "Shop POS Terminal"}
              </h1>
              <Badge
                variant="outline"
                className="text-[10px] font-mono rounded-sm px-1.5 py-0 border-primary/30 text-primary shrink-0"
              >
                {store?.branchCode || "MAIN-01"}
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground truncate mt-0.5">
              {store?.industryType || "Retail POS"} · {store?.currencyCode || "PKR"} ({store?.currencySymbol || "Rs"})
            </p>
          </div>

          <nav className="hidden lg:flex items-center gap-1 ml-3 border-l border-border pl-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => router.push(ROUTES.DASHBOARD)}
              className="text-xs h-8 text-muted-foreground hover:text-foreground"
            >
              <AppIcon name="dashboard" className="text-sm mr-1" />
              Dashboard
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => router.push(ROUTES.PRODUCTS)}
              className="text-xs h-8 text-muted-foreground hover:text-foreground"
            >
              <AppIcon name="inventory_2" className="text-sm mr-1" />
              Products
            </Button>
          </nav>
        </div>

        {/* Right: Clock + Cashier + Actions */}
        <div className="flex items-center gap-3 shrink-0">
          {timeString && (
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-muted/40 border border-border text-xs font-mono text-muted-foreground">
              <AppIcon name="schedule" className="text-sm text-primary" />
              <span>{timeString}</span>
            </div>
          )}

          <div className="hidden sm:flex items-center gap-2 border border-border rounded-md px-2.5 py-1 bg-muted/20">
            <div className="h-6 w-6 rounded-sm bg-primary/10 text-primary flex items-center justify-center text-xs">
              <AppIcon name="shield_person" className="text-sm" />
            </div>
            <div className="flex flex-col text-left text-xs leading-none">
              <span className="font-semibold text-foreground">{session?.name || "Cashier"}</span>
              <span className="text-[9px] text-muted-foreground uppercase tracking-wider mt-0.5">
                {session?.role || "OWNER"}
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={openShortcutsDialog}
            className="text-xs h-8 text-muted-foreground hover:text-foreground cursor-pointer px-2 gap-1"
            title="Keyboard Shortcuts & Hotkeys (Ctrl+/)"
          >
            <AppIcon name="keyboard" className="text-base" />
            <span className="hidden xl:inline text-[10px] font-mono text-muted-foreground/80">Ctrl+/</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleLaunchPos}
            className="text-xs h-8 rounded-md font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-xs cursor-pointer"
          >
            <AppIcon name="point_of_sale" className="text-sm mr-1" />
            <span>{DASHBOARD_LABELS.LAUNCH_POS_BTN}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            className="text-xs h-8 rounded-md border-border hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 cursor-pointer"
          >
            <AppIcon name="logout" className="text-sm mr-1" />
            <span className="hidden sm:inline">{DASHBOARD_LABELS.SIGN_OUT_BTN}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
