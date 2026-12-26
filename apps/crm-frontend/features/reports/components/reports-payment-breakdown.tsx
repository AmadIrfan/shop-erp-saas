"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { PaymentBreakdownItem } from "../types";

export interface ReportsPaymentBreakdownProps {
  items: PaymentBreakdownItem[];
  currencySymbol: string;
  totalCollected: number;
}

export function ReportsPaymentBreakdown({
  items,
  currencySymbol,
  totalCollected,
}: ReportsPaymentBreakdownProps) {
  return (
    <Card className="p-3 bg-card border-border rounded-md space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="account_balance_wallet" className="text-sm text-primary" />
          Tender &amp; Payment Breakdown
        </span>
        <span className="text-[11px] font-mono text-muted-foreground">{items.length} tender(s)</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {items.map((pm) => {
          const pct = totalCollected > 0 ? ((pm.amount / totalCollected) * 100).toFixed(1) : "0.0";
          return (
            <div key={pm.code} className="border border-border/70 rounded-md p-2.5 bg-muted/20 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <DynamicIcon name={pm.icon || "payments"} className="text-sm text-primary" />
                  <span className="text-xs font-semibold truncate">{pm.displayName}</span>
                </div>
                <p className="text-sm font-bold font-mono tabular-nums mt-1">
                  {currencySymbol} {pm.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-right shrink-0">
                <Badge variant="outline" className="text-[10px] font-mono">{pct}%</Badge>
                <p className="text-[10px] text-muted-foreground mt-1">{pm.count} txn(s)</p>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
