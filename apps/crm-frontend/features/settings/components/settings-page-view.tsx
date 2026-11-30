"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { PageBackButton } from "@/components/page-back-button";
import { ROUTES } from "@/lib/routes";
import { useShortcutsContext } from "@/features/shortcuts";
import type { StoreMetadataSummary } from "@/features/dashboard/types";

export interface SettingsPageViewProps {
  store: StoreMetadataSummary | null;
  locations: Array<{ id: string; name: string; code: string; type: string }>;
}

export function SettingsPageView({ store, locations }: SettingsPageViewProps) {
  const router = useRouter();
  const { getShortcutKey } = useShortcutsContext();

  const shortcutsHotkey = getShortcutKey("NAV_SHORTCUTS");
  const systemHotkey = getShortcutKey("NAV_SYSTEM");
  const sections = [
    { name: "Dashboard", route: ROUTES.DASHBOARD, code: "HOME", icon: "dashboard" },
    { name: "Products Catalog", route: ROUTES.PRODUCTS, code: "NAV_PRODUCTS", icon: "inventory_2" },
    { name: "Categories", route: ROUTES.CATEGORIES, code: "NAV_CATEGORIES", icon: "category" },
    { name: "Stock Units", route: ROUTES.UNITS, code: "NAV_UNITS", icon: "straighten" },
    { name: "Stores & Locations", route: ROUTES.STORES, code: "NAV_STORES", icon: "storefront" },
    { name: "Store Settings", route: ROUTES.SETTINGS, code: "NAV_SETTINGS", icon: "settings" },
    { name: "Keyboard Shortcuts", route: ROUTES.SHORTCUTS, code: "NAV_SHORTCUTS", icon: "keyboard" },
    { name: "System & Diagnostics", route: ROUTES.SYSTEM, code: "NAV_SYSTEM", icon: "dns" },
  ];

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-card border border-border rounded-md px-4 py-3">
        <div className="flex items-center gap-3">
          <PageBackButton href={ROUTES.DASHBOARD} label="Dashboard" />
          <div>
            <h1 className="text-base font-bold text-foreground flex items-center gap-2">
              <GoogleIcon name="settings" className="text-primary text-lg" />
              Store &amp; Application Settings
            </h1>
            <p className="text-xs text-muted-foreground">
              Manage store identity, active store locations, theme, and keyboard shortcuts.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.SETUP)}>
            <GoogleIcon name="edit" className="text-sm" />
            <span>Edit Store Setup</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Store Identity from PostgreSQL */}
        <Card className="p-4 bg-card border-border rounded-md space-y-3">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <GoogleIcon name="storefront" className="text-primary text-base" />
              Store Identity (PostgreSQL)
            </span>
            <Badge variant="secondary" className="text-[10px] font-mono">
              {store?.currencyCode || "PKR"}
            </Badge>
          </div>
          {store ? (
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
                <p className="text-[10px] text-muted-foreground">Store Name</p>
                <p className="font-semibold text-foreground mt-0.5">{store.storeName}</p>
              </div>
              <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
                <p className="text-[10px] text-muted-foreground">Industry Vertical</p>
                <p className="font-semibold text-foreground mt-0.5">{store.industryType || "General"}</p>
              </div>
              <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
                <p className="text-[10px] text-muted-foreground">Phone</p>
                <p className="font-mono text-foreground mt-0.5">{store.phone || "—"}</p>
              </div>
              <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
                <p className="text-[10px] text-muted-foreground">Branch Code</p>
                <p className="font-mono text-foreground mt-0.5">{store.branchCode || "—"}</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">No store configuration found in database.</p>
          )}
        </Card>

        {/* Active Stores / Locations from PostgreSQL */}
        <Card className="p-4 bg-card border-border rounded-md space-y-3">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <GoogleIcon name="store" className="text-primary text-base" />
              Configured Stores ({locations.length})
            </span>
          </div>
          <div className="space-y-1.5">
            {locations.length === 0 ? (
              <p className="text-xs text-muted-foreground">No stores configured in PostgreSQL.</p>
            ) : (
              locations.map((loc) => (
                <div key={loc.id} className="flex items-center justify-between p-2 rounded-md bg-muted/30 border border-border/60 text-xs">
                  <div className="flex items-center gap-2">
                    <GoogleIcon name="storefront" className="text-primary text-sm" />
                    <span className="font-medium text-foreground">{loc.name.replace(/Godown/gi, "Store")}</span>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-mono">{loc.code}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Quick Navigation to Shortcuts & System */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Card className="p-4 bg-card border-border rounded-md flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <GoogleIcon name="keyboard" className="text-primary text-base" />
              Keyboard Shortcuts Customization
            </p>
            <p className="text-[11px] text-muted-foreground">
              Remap navigation, tab, product, and POS hotkeys in PostgreSQL.
            </p>
          </div>
          <Button type="button" size="sm" onClick={() => router.push(ROUTES.SHORTCUTS)}>
            <span>Open</span>
            {shortcutsHotkey && <kbd className="px-1 text-[10px] font-mono rounded-sm bg-background/20">{shortcutsHotkey}</kbd>}
          </Button>
        </Card>

        <Card className="p-4 bg-card border-border rounded-md flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <GoogleIcon name="dns" className="text-primary text-base" />
              System &amp; Diagnostics
            </p>
            <p className="text-[11px] text-muted-foreground">
              View PostgreSQL runtime status, Electron workspace info, and logs.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.SYSTEM)}>
            <span>Open</span>
            {systemHotkey && <kbd className="px-1 text-[10px] font-mono rounded-sm bg-muted">{systemHotkey}</kbd>}
          </Button>
        </Card>
      </div>

      {/* Sections Directory & Update Shortcut Keys */}
      <Card className="p-4 bg-card border-border rounded-md space-y-3">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Application Sections &amp; Shortcut Keys
          </span>
          <Button type="button" size="sm" variant="outline" onClick={() => router.push(ROUTES.SHORTCUTS)}>
            <GoogleIcon name="keyboard" className="text-sm" />
            <span>Update Shortcut Keys</span>
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {sections.map((sec) => {
            const hk = sec.code === "HOME" ? "Home" : getShortcutKey(sec.code);
            return (
              <div key={sec.route} className="flex items-center justify-between p-2.5 rounded-md bg-muted/30 border border-border/60 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <GoogleIcon name={sec.icon} className="text-primary text-sm shrink-0" />
                  <span className="font-medium text-foreground truncate">{sec.name}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {hk && <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded-sm bg-background border border-border">{hk}</kbd>}
                  <Button type="button" variant="ghost" size="sm" onClick={() => router.push(ROUTES.SHORTCUTS)}>
                    Update
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
