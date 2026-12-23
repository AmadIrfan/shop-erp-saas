"use client";

import * as React from "react";
import { Card } from "@/components/ui/card";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";
import type { DashboardKpiMetrics } from "../types";

export interface DashboardKpiStripProps {
  metrics: DashboardKpiMetrics;
  currencySymbol: string;
  isLoading: boolean;
  onNavigate: (route: string) => void;
}

export function DashboardKpiStrip({
  metrics,
  currencySymbol,
  isLoading,
  onNavigate,
}: DashboardKpiStripProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-16 rounded-md bg-muted/50 animate-pulse border border-border/50" />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Today's Sales",
      value: `${currencySymbol} ${Number(metrics.todayRevenue || 0).toFixed(2)}`,
      sub: `${metrics.todayOrdersCount} order(s) today`,
      icon: "payments",
      tone: "text-primary",
      route: ROUTES.REPORTS,
    },
    {
      label: "Customer Credit Due",
      value: `${currencySymbol} ${Number(metrics.totalKhataBalance || 0).toFixed(2)}`,
      sub: `${metrics.totalCustomers} customer(s)`,
      icon: "account_balance_wallet",
      tone: Number(metrics.totalKhataBalance) > 0 ? "text-amber-600" : "text-emerald-600",
      route: ROUTES.CUSTOMERS,
    },
    {
      label: "Low Stock Alerts",
      value: String(metrics.lowStockCount),
      sub: metrics.lowStockCount > 0 ? "Needs restock" : "Inventory healthy",
      icon: "warning",
      tone: metrics.lowStockCount > 0 ? "text-destructive" : "text-emerald-600",
      route: ROUTES.LOW_STOCK,
    },
    {
      label: "Catalog Items",
      value: String(metrics.totalProducts),
      sub: `${metrics.totalCategories} categories`,
      icon: "inventory_2",
      tone: "text-muted-foreground",
      route: ROUTES.PRODUCTS,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
      {cards.map((c) => (
        <Card
          key={c.label}
          onClick={() => onNavigate(c.route)}
          className="p-2.5 bg-card border-border rounded-md cursor-pointer hover:border-primary/40 transition-colors flex items-center justify-between gap-2"
        >
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground truncate">{c.label}</p>
            <p className="text-sm font-bold font-mono tabular-nums text-foreground truncate mt-0.5">{c.value}</p>
            <p className="text-[10px] text-muted-foreground truncate">{c.sub}</p>
          </div>
          <GoogleIcon name={c.icon} className={`text-lg shrink-0 ${c.tone}`} />
        </Card>
      ))}
    </div>
  );
}
