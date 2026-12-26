"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { PageBackButton } from "@/components/page-back-button";
import { ROUTES } from "@/lib/routes";
import { SettingsBillingRulesCard } from "./settings-billing-rules-card";
import { SettingsMessagingCard } from "./settings-messaging-card";
import type { StoreMetadataSummary } from "@/features/dashboard/types";

export interface SettingsPageViewProps {
  store: StoreMetadataSummary | null;
  locations: Array<{ id: string; name: string; code: string; type: string }>;
}

type SettingsTab = "billing" | "messaging" | "identity" | "stores";

const SIDEBAR_ITEMS: Array<{ id: SettingsTab; label: string; icon: string }> = [
  { id: "billing", label: "Invoice & Customer Rules", icon: "receipt_long" },
  { id: "messaging", label: "WhatsApp, Email & SMS", icon: "chat" },
  { id: "identity", label: "Store Identity", icon: "storefront" },
  { id: "stores", label: "Configured Stores", icon: "warehouse" },
];

const QUICK_PAGES = [
  { label: "Customers Directory", route: ROUTES.CUSTOMERS, icon: "group" },
  { label: "Keyboard Shortcuts", route: ROUTES.SHORTCUTS, icon: "keyboard" },
  { label: "Stores & Locations", route: ROUTES.STORES, icon: "storefront" },
  { label: "System & Diagnostics", route: ROUTES.SYSTEM, icon: "dns" },
  { label: "Edit Store Setup", route: ROUTES.SETUP, icon: "tune" },
];

export function SettingsPageView({ store, locations }: SettingsPageViewProps) {
  const router = useRouter();
  const [state, setState] = React.useState<{ activeTab: SettingsTab }>({ activeTab: "billing" });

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
            <p className="text-xs text-muted-foreground">Configure invoice numbering, customer rules, store identity, and system pages.</p>
          </div>
        </div>
        <ThemeToggle />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        <Card className="lg:col-span-3 p-2.5 bg-card border-border rounded-md space-y-3">
          <div className="space-y-1">
            <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Settings Sections</p>
            {SIDEBAR_ITEMS.map((item) => (
              <Button key={item.id} type="button" variant={state.activeTab === item.id ? "default" : "ghost"} size="sm"
                onClick={() => setState({ activeTab: item.id })} className="w-full justify-start text-xs">
                <DynamicIcon name={item.icon} className="text-sm shrink-0" />
                <span className="truncate">{item.label}</span>
              </Button>
            ))}
          </div>
          <div className="border-t border-border/60 pt-2.5 space-y-1">
            <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Navigate to Page</p>
            {QUICK_PAGES.map((pg) => (
              <Button key={pg.route} type="button" variant="outline" size="sm" onClick={() => router.push(pg.route)} className="w-full justify-between text-xs">
                <span className="flex items-center gap-2 truncate"><DynamicIcon name={pg.icon} className="text-sm text-primary shrink-0" />{pg.label}</span>
                <GoogleIcon name="arrow_forward" className="text-xs text-muted-foreground shrink-0" />
              </Button>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-9 space-y-3">
          {state.activeTab === "billing" && <SettingsBillingRulesCard store={store} />}

          {state.activeTab === "messaging" && <SettingsMessagingCard />}

          {state.activeTab === "identity" && (
            <Card className="p-4 bg-card border-border rounded-md space-y-3">
              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Store Identity (PostgreSQL)</span>
                <Badge variant="secondary" className="text-[10px] font-mono">{store?.currencyCode || "PKR"}</Badge>
              </div>
              {store ? (
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-md bg-muted/30 border border-border/60"><p className="text-[10px] text-muted-foreground">Store Name</p><p className="font-semibold mt-0.5">{store.storeName}</p></div>
                  <div className="p-2.5 rounded-md bg-muted/30 border border-border/60"><p className="text-[10px] text-muted-foreground">Industry Vertical</p><p className="font-semibold mt-0.5">{store.industryType || "General"}</p></div>
                  <div className="p-2.5 rounded-md bg-muted/30 border border-border/60"><p className="text-[10px] text-muted-foreground">Phone</p><p className="font-mono mt-0.5">{store.phone || "—"}</p></div>
                  <div className="p-2.5 rounded-md bg-muted/30 border border-border/60"><p className="text-[10px] text-muted-foreground">Branch Code</p><p className="font-mono mt-0.5">{store.branchCode || "—"}</p></div>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No store configuration found.</p>
              )}
            </Card>
          )}

          {state.activeTab === "stores" && (
            <Card className="p-4 bg-card border-border rounded-md space-y-3">
              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Configured Stores ({locations.length})</span>
                <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.STORES)}>Manage Stores</Button>
              </div>
              <div className="space-y-1.5">
                {locations.map((loc) => (
                  <div key={loc.id} className="flex items-center justify-between p-2.5 rounded-md bg-muted/30 border border-border/60 text-xs">
                    <span className="font-medium flex items-center gap-2"><GoogleIcon name="storefront" className="text-primary text-sm" />{loc.name.replace(/Godown/gi, "Warehouse")}</span>
                    <Badge variant="outline" className="text-[10px] font-mono">{loc.code}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
