"use client";

import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Card } from "@/components/ui/card";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { SalesTrendBucket } from "../types";

export interface ReportsSalesChartProps {
  trend: SalesTrendBucket[];
  currencySymbol: string;
}

interface TrendTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number; payload?: SalesTrendBucket }>;
  label?: string;
  currencySymbol: string;
}

function TrendTooltip({ active, payload, label, currencySymbol }: TrendTooltipProps) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  return (
    <div className="bg-popover border border-border rounded-md px-2.5 py-1.5 shadow-sm text-xs">
      <p className="text-[10px] font-medium text-muted-foreground">{label} ({row?.orders ?? 0} orders)</p>
      <p className="font-mono font-bold text-foreground">
        {currencySymbol} {Number(row?.revenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </p>
    </div>
  );
}

export function ReportsSalesChart({ trend, currencySymbol }: ReportsSalesChartProps) {
  return (
    <Card className="p-3.5 bg-card border-border rounded-md space-y-2.5">
      <div className="flex items-center gap-2">
        <div className="h-6 w-6 rounded-sm bg-primary/10 text-primary flex items-center justify-center">
          <GoogleIcon name="bar_chart" className="text-sm" />
        </div>
        <div>
          <h3 className="text-xs font-bold text-foreground leading-none">Revenue Trend ({currencySymbol})</h3>
          <p className="text-[10px] text-muted-foreground mt-0.5">Collected sales across the selected window</p>
        </div>
      </div>
      {trend.length === 0 ? (
        <div className="py-8 text-center text-xs text-muted-foreground border border-dashed border-border rounded-md">
          No paid orders recorded in this date range.
        </div>
      ) : (
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <YAxis axisLine={false} tickLine={false} width={58} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickFormatter={(v) => `${currencySymbol} ${Number(v).toLocaleString()}`} />
              <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.45 }} content={<TrendTooltip currencySymbol={currencySymbol} />} />
              <Bar dataKey="revenue" fill="var(--primary)" maxBarSize={38} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
