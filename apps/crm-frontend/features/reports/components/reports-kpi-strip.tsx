"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { DailySalesSummary } from "../types";

export interface ReportsKpiStripProps {
  summary: DailySalesSummary;
  currencySymbol: string;
}

export function ReportsKpiStrip({ summary, currencySymbol }: ReportsKpiStripProps) {
  const fmt = (v: string | number) =>
    `${currencySymbol} ${Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const cards = [
    { label: "Net Collected Revenue", value: fmt(summary.netCollectedRevenue), sub: `${summary.paidOrdersCount} paid order(s)`, icon: "payments", accent: "text-primary" },
    { label: "Gross Sales & Tax", value: fmt(summary.grossSales), sub: `Tax: ${fmt(summary.totalTax)} • Disc: ${fmt(summary.totalDiscount)}`, icon: "receipt_long", accent: "text-foreground" },
    { label: "Unpaid / Credit Bills", value: fmt(summary.unpaidTotal), sub: `${summary.unpaidOrdersCount} pending order(s)`, icon: "schedule", accent: "text-amber-600" },
    { label: "Avg Ticket & Voided", value: fmt(summary.averageOrderValue), sub: `${summary.totalItemsSold} items • Voided: ${summary.voidedOrdersCount} (${fmt(summary.voidedTotal)})`, icon: "analytics", accent: "text-foreground" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
      {cards.map((c) => (
        <Card key={c.label} className="p-2.5 bg-card border-border rounded-md flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{c.label}</p>
            <p className={`text-sm font-bold font-mono tabular-nums mt-0.5 ${c.accent}`}>{c.value}</p>
            <p className="text-[10px] text-muted-foreground truncate mt-0.5">{c.sub}</p>
          </div>
          <GoogleIcon name={c.icon} className={`text-lg shrink-0 ${c.accent}`} />
        </Card>
      ))}
    </div>
  );
}
