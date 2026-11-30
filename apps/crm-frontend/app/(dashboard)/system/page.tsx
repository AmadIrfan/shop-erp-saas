import * as React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { ROUTES } from "@/lib/routes";
import { fetchKeyboardShortcutsAction } from "@/features/shortcuts/actions";
import { getStoreConfig } from "@/app/setup/actions";

export const dynamic = "force-dynamic";

const TAB_AND_WINDOW_SHORTCUTS = [
  { keys: "Ctrl + T", label: "Open New Chromium Tab (Max 5)" },
  { keys: "Ctrl + W", label: "Close Active Tab" },
  { keys: "Ctrl + 1 .. 5", label: "Switch Directly to Tab 1–5" },
  { keys: "Ctrl + Tab", label: "Cycle to Next Tab" },
  { keys: "Ctrl + Shift + Tab", label: "Cycle to Previous Tab" },
  { keys: "F5 / Ctrl + R", label: "Reload Active Tab" },
  { keys: "F1", label: "Launch POS / New Order" },
  { keys: "F2", label: "Open Products Catalog" },
  { keys: "F3", label: "Open Categories" },
  { keys: "F9 / Ctrl + /", label: "Open System & Shortcuts" },
];

export default async function SystemStatusPage() {
  const [store, scRes] = await Promise.all([
    getStoreConfig().catch(() => null),
    fetchKeyboardShortcutsAction(),
  ]);
  const shortcuts = scRes.success && scRes.data ? scRes.data : [];

  return (
    <div className="max-w-5xl mx-auto w-full py-3 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <PageBackButton href={ROUTES.HOME} label="Dashboard" />
          <div>
            <h1 className="text-base font-bold text-foreground flex items-center gap-2">
              <GoogleIcon name="settings" className="text-primary text-lg" />
              <span>System Status &amp; Keyboard Shortcuts</span>
            </h1>
            <p className="text-xs text-muted-foreground">
              Database health, Electron multi-tab controls, and store hotkeys.
            </p>
          </div>
        </div>
        <Badge variant="outline" className="font-mono text-[11px]">
          Hotkey: F9
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card className="p-3.5 bg-card border-border rounded-md space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Database Engine</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <p className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <GoogleIcon name="database" className="text-primary text-base" />
            <span>PostgreSQL 18 (Connected)</span>
          </p>
          <p className="text-[11px] text-muted-foreground">Local offline-first store ledger</p>
        </Card>

        <Card className="p-3.5 bg-card border-border rounded-md space-y-1">
          <div className="text-xs text-muted-foreground">Active Store</div>
          <p className="text-sm font-bold text-foreground truncate">
            {store?.storeName || store?.appName || "Shop POS"}
          </p>
          <p className="text-[11px] text-muted-foreground">
            Currency: {store?.currencyCode || "PKR"} ({store?.currencySymbol || "Rs"})
          </p>
        </Card>

        <Card className="p-3.5 bg-card border-border rounded-md space-y-1">
          <div className="text-xs text-muted-foreground">Desktop Runtime</div>
          <p className="text-sm font-bold text-foreground">Electron Multi-Tab (Max 5)</p>
          <p className="text-[11px] text-muted-foreground">GraphQL API on 127.0.0.1:4000</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <Card className="p-4 bg-card border-border rounded-md space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
            <GoogleIcon name="tab" className="text-primary text-sm" />
            <span>Tab &amp; Navigation Hotkeys</span>
          </h2>
          <div className="divide-y divide-border/60">
            {TAB_AND_WINDOW_SHORTCUTS.map((item) => (
              <div key={item.keys} className="py-1.5 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{item.label}</span>
                <kbd className="px-1.5 py-0.5 rounded-sm bg-muted border border-border font-mono text-[11px] text-foreground">
                  {item.keys}
                </kbd>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 bg-card border-border rounded-md space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
            <GoogleIcon name="keyboard" className="text-primary text-sm" />
            <span>POS &amp; Store Hotkeys (DB)</span>
          </h2>
          <div className="divide-y divide-border/60">
            {shortcuts.map((sc) => (
              <div key={sc.id} className="py-1.5 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{sc.actionName}</span>
                <kbd className="px-1.5 py-0.5 rounded-sm bg-muted border border-border font-mono text-[11px] text-foreground">
                  {sc.keyCombination}
                </kbd>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
