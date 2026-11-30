"use client";

import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { ProductActivityItem } from "@/features/products/types";

export interface ProductPriceHistoryChartProps {
  currentPrice: string;
  currentCost: string | null;
  activities: ProductActivityItem[];
}

interface PricePoint {
  date: string;
  retail: number;
  cost: number | null;
}

export function ProductPriceHistoryChart({
  currentPrice,
  currentCost,
  activities,
}: ProductPriceHistoryChartProps) {
  const data = useMemo<PricePoint[]>(() => {
    const sorted = [...activities].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    const priceEvents = sorted.filter(
      (a) => a.actionType === "PRICE_UPDATE" || a.actionType === "COST_UPDATE" || a.actionType === "CREATION"
    );

    if (priceEvents.length === 0) {
      return [
        {
          date: "Current",
          retail: Number(currentPrice) || 0,
          cost: currentCost ? Number(currentCost) : null,
        },
      ];
    }

    let runningRetail = Number(currentPrice) || 0;
    let runningCost: number | null = currentCost ? Number(currentCost) : null;

    const firstPriceUpdate = priceEvents.find((e) => e.actionType === "PRICE_UPDATE" && e.oldValue);
    if (firstPriceUpdate?.oldValue && !isNaN(Number(firstPriceUpdate.oldValue))) {
      runningRetail = Number(firstPriceUpdate.oldValue);
    }
    const firstCostUpdate = priceEvents.find((e) => e.actionType === "COST_UPDATE" && e.oldValue);
    if (firstCostUpdate?.oldValue && !isNaN(Number(firstCostUpdate.oldValue))) {
      runningCost = Number(firstCostUpdate.oldValue);
    }

    const points: PricePoint[] = [];
    for (const ev of priceEvents) {
      if (ev.actionType === "PRICE_UPDATE" && ev.newValue && !isNaN(Number(ev.newValue))) {
        runningRetail = Number(ev.newValue);
      }
      if (ev.actionType === "COST_UPDATE" && ev.newValue && !isNaN(Number(ev.newValue))) {
        runningCost = Number(ev.newValue);
      }
      points.push({
        date: new Date(ev.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        retail: runningRetail,
        cost: runningCost,
      });
    }

    return points;
  }, [activities, currentPrice, currentCost]);

  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-3">
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <div className="flex items-center gap-2">
          <GoogleIcon name="analytics" className="text-primary text-lg" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Price &amp; Cost History
          </h3>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono">
          {data.length} data point{data.length === 1 ? "" : "s"}
        </Badge>
      </div>

      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} width={55} />
            <Tooltip />
            <Line type="monotone" dataKey="retail" name="Retail Price (Rs)" stroke="#4f46e5" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="cost" name="Cost Price (Rs)" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
