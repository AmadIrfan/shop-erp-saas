import * as React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { StoreMetadataSummary } from "@/features/dashboard/types";

export function SettingsSystemView({ store, shortcutsCount }: { store: StoreMetadataSummary | null; shortcutsCount: number }) {
  return (
    <div className="space-y-3">
      <Card className="p-4 bg-card border-border rounded-md space-y-3">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <GoogleIcon name="dns" className="text-primary text-base" />
            System &amp; PostgreSQL Diagnostics
          </span>
          <Badge variant="secondary" className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">ONLINE</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
            <p className="text-[10px] text-muted-foreground">Database Engine</p>
            <p className="font-semibold mt-0.5">PostgreSQL + Drizzle ORM</p>
          </div>
          <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
            <p className="text-[10px] text-muted-foreground">Active Store</p>
            <p className="font-semibold mt-0.5">{store?.storeName || "Store POS"}</p>
          </div>
          <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
            <p className="text-[10px] text-muted-foreground">Registered Shortcuts</p>
            <p className="font-mono font-bold mt-0.5">{shortcutsCount}</p>
          </div>
          <div className="p-2.5 rounded-md bg-muted/30 border border-border/60">
            <p className="text-[10px] text-muted-foreground">Runtime Mode</p>
            <p className="font-mono mt-0.5">{process.env.NODE_ENV || "production"}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
