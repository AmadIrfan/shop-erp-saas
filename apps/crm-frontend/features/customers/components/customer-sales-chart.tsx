"use client";

import React, { useMemo } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Card } from "@/components/ui/card";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { PosOrderRecord } from "@/features/pos/types";

const PERIOD_OPTIONS = [
  { value: "MONTHLY" as const, label: "Monthly" },
  { value: "YEARLY" as const, label: "Yearly" },
];

export interface CustomerSalesChartProps {
  invoices: PosOrderRecord[];
  currencySymbol: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number }>;
  label?: string;
  currencySymbol: string;
}

function SalesTooltip({ active, payload, label, currencySymbol }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const val = Number(payload[0]?.value || 0);
  return (
    <div className="bg-popover border border-border rounded-md px-2.5 py-1.5 shadow-sm text-xs">
      <p className="text-[10px] font-medium text-muted-foreground">{label}</p>
      <p className="font-mono font-bold text-foreground">
        {currencySymbol} {val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </p>
    </div>
  );
}

export function CustomerSalesChart({ invoices, currencySymbol }: CustomerSalesChartProps) {
  const [state, setState] = React.useState<{ period: "MONTHLY" | "YEARLY" }>({ period: "MONTHLY" });

  const chartData = useMemo(() => {
    const valid = invoices.filter((i) => i.status !== "HOLD" && i.status !== "VOID");
    const bucket = new Map<string, number>();
    for (const inv of valid) {
      const d = new Date(inv.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const key =
        state.period === "YEARLY"
          ? String(d.getFullYear())
          : d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      bucket.set(key, (bucket.get(key) || 0) + (Number(inv.total) || 0));
    }
    return Array.from(bucket.entries())
      .slice(-12)
      .map(([label, total]) => ({ label, total: Number(total.toFixed(2)) }));
  }, [invoices, state.period]);

  return (
    <Card className="p-3.5 bg-card border-border rounded-md space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-sm bg-primary/10 text-primary flex items-center justify-center">
            <GoogleIcon name="bar_chart" className="text-sm" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-foreground leading-none">Purchase Trend ({currencySymbol})</h3>
            <p className="text-[10px] text-muted-foreground mt-0.5">Completed sales volume over time</p>
          </div>
        </div>
        <div className="w-36">
          <OptionButtonGroup value={state.period} options={PERIOD_OPTIONS} columns={2} onChange={(v) => setState({ period: v })} />
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="py-10 text-center text-xs text-muted-foreground border border-dashed border-border rounded-md">
          No completed sales to chart yet.
        </div>
      ) : (
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={56}
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                tickFormatter={(v) => `${currencySymbol} ${Number(v).toLocaleString()}`}
              />
              <Tooltip
                cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                content={<SalesTooltip currencySymbol={currencySymbol} />}
              />
              <Bar dataKey="total" fill="var(--primary)" maxBarSize={38} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
