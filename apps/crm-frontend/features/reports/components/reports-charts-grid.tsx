"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Card } from "@/components/ui/card";
import { GoogleIcon } from "@/components/ui/google-icon";
import type {
  CashierBreakdownItem,
  PaymentBreakdownItem,
  SalesTrendBucket,
  TopProductReportItem,
} from "../types";

const CHART_COLORS = ["var(--primary)", "#10b981", "#f59e0b", "#6366f1", "#ec4899", "#06b6d4"];

export interface ReportsChartsGridProps {
  trend: SalesTrendBucket[];
  paymentBreakdown: PaymentBreakdownItem[];
  topProducts: TopProductReportItem[];
  cashierBreakdown: CashierBreakdownItem[];
  currencySymbol: string;
}

export function ReportsChartsGrid({
  trend,
  paymentBreakdown,
  topProducts,
  cashierBreakdown,
  currencySymbol,
}: ReportsChartsGridProps) {
  const activeTenders = paymentBreakdown.filter((p) => p.amount > 0);
  const top5Products = topProducts.slice(0, 5).map((p) => ({
    name: p.productName.length > 14 ? `${p.productName.slice(0, 14)}…` : p.productName,
    revenue: Number(p.revenue.toFixed(2)),
    quantity: p.quantity,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
      <Card className="lg:col-span-5 p-3 bg-card border-border rounded-md space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <GoogleIcon name="show_chart" className="text-sm text-primary" />
            Revenue Trend
          </p>
          <span className="text-[10px] font-mono text-muted-foreground">{trend.length} interval(s)</span>
        </div>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={(val) => `${currencySymbol} ${Number(val ?? 0).toFixed(2)}`} />
              <Area type="monotone" dataKey="revenue" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.18} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="lg:col-span-3 p-3 bg-card border-border rounded-md space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="donut_large" className="text-sm text-primary" />
          Tender Split
        </p>
        {activeTenders.length === 0 ? (
          <div className="h-44 flex items-center justify-center text-xs text-muted-foreground">No tender data</div>
        ) : (
          <div className="h-44 w-full flex flex-col items-center">
            <ResponsiveContainer width="100%" height={132}>
              <PieChart>
                <Pie data={activeTenders} dataKey="amount" nameKey="displayName" innerRadius={32} outerRadius={54} paddingAngle={2}>
                  {activeTenders.map((entry, idx) => (
                    <Cell key={entry.code} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => `${currencySymbol} ${Number(val ?? 0).toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-x-2 gap-y-0.5 text-[10px]">
              {activeTenders.map((t, idx) => (
                <span key={t.code} className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
                  {t.displayName}
                </span>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card className="lg:col-span-4 p-3 bg-card border-border rounded-md space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <GoogleIcon name="leaderboard" className="text-sm text-primary" />
            Top 5 Products &amp; Cashiers
          </p>
          <span className="text-[10px] font-mono text-muted-foreground">{cashierBreakdown.length} cashier(s)</span>
        </div>
        {top5Products.length === 0 ? (
          <div className="h-32 flex items-center justify-center text-xs text-muted-foreground">No product sales</div>
        ) : (
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top5Products} margin={{ top: 4, right: 4, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 9 }} />
                <Tooltip formatter={(val) => `${currencySymbol} ${Number(val ?? 0).toFixed(2)}`} />
                <Bar dataKey="revenue" fill="var(--primary)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-border/60">
          {cashierBreakdown.slice(0, 4).map((c) => (
            <span key={c.cashierName} className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-muted/40 border border-border">
              {c.cashierName}: {c.ordersCount} ({currencySymbol} {c.totalAmount.toFixed(0)})
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}
