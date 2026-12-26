"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";
import { SettingsBillingRulesCard } from "./settings-billing-rules-card";
import type { StoreMetadataSummary } from "@/features/dashboard/types";

export interface SettingsStoreViewProps {
  store: StoreMetadataSummary | null;
  locations: Array<{ id: string; name: string; code: string; type: string }>;
}

export function SettingsStoreView({ store, locations }: SettingsStoreViewProps) {
  const router = useRouter();

  return (
    <div className="space-y-3">
      <SettingsBillingRulesCard store={store} />

      <Card className="p-4 bg-card border-border rounded-md space-y-3">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Store Identity</span>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-[10px] font-mono">{store?.currencyCode || "PKR"}</Badge>
            <Button type="button" variant="outline" size="sm" onClick={() => router.push(`${ROUTES.SETUP}?mode=edit&step=1`)}>Edit Setup</Button>
          </div>
        </div>
        {store ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="p-2.5 rounded-md bg-muted/30 border border-border/60"><p className="text-[10px] text-muted-foreground">Store Name</p><p className="font-semibold mt-0.5">{store.storeName}</p></div>
            <div className="p-2.5 rounded-md bg-muted/30 border border-border/60"><p className="text-[10px] text-muted-foreground">Industry</p><p className="font-semibold mt-0.5">{store.industryType || "General"}</p></div>
            <div className="p-2.5 rounded-md bg-muted/30 border border-border/60"><p className="text-[10px] text-muted-foreground">Phone</p><p className="font-mono mt-0.5">{store.phone || "—"}</p></div>
            <div className="p-2.5 rounded-md bg-muted/30 border border-border/60"><p className="text-[10px] text-muted-foreground">Branch Code</p><p className="font-mono mt-0.5">{store.branchCode || "—"}</p></div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">No store configuration found.</p>
        )}
      </Card>

      <Card className="p-4 bg-card border-border rounded-md space-y-2.5">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Configured Stores ({locations.length})</span>
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.STORES)}>Manage Stores</Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {locations.map((loc) => (
            <div key={loc.id} className="flex items-center justify-between p-2 rounded-md bg-muted/30 border border-border/60 text-xs">
              <span className="font-medium flex items-center gap-2"><GoogleIcon name="storefront" className="text-primary text-sm" />{loc.name.replace(/Godown/gi, "Warehouse")}</span>
              <Badge variant="outline" className="text-[10px] font-mono">{loc.code}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
