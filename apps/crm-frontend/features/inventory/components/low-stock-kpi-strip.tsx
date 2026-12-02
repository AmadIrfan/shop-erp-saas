"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { LowStockReportSummary } from "../types";

export interface LowStockKpiStripProps {
  summary: LowStockReportSummary;
  currencySymbol: string;
}

export function LowStockKpiStrip({ summary, currencySymbol }: LowStockKpiStripProps) {
  const cards = [
    { label: "Total Low Stock Alerts", value: String(summary.totalAlerts), icon: "warning", accent: "text-amber-600" },
    { label: "Out of Stock (0)", value: String(summary.outOfStockCount), icon: "error", accent: "text-destructive" },
    { label: "Total Deficit Units", value: String(summary.totalDeficitUnits), icon: "inventory_2", accent: "text-primary" },
    { label: "Est. Restock Cost", value: `${currencySymbol} ${Number(summary.estimatedRestockCost).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: "payments", accent: "text-foreground" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
      {cards.map((c) => (
        <Card key={c.label} className="p-2.5 bg-card border-border rounded-md flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{c.label}</p>
            <p className={`text-sm font-bold font-mono tabular-nums mt-0.5 ${c.accent}`}>{c.value}</p>
          </div>
          <GoogleIcon name={c.icon} className={`text-lg ${c.accent}`} />
        </Card>
      ))}
    </div>
  );
}
