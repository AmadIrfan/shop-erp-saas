"use client";

import * as React from "react";
import { DynamicIcon } from "@/components/ui/app-icon";
import { METRO_COLOR_CLASSES, DASHBOARD_LABELS } from "../constants";
import type { DashboardTileConfig, DashboardKpiMetrics } from "../types";

export interface DashboardLiveTileProps {
  tile: DashboardTileConfig;
  metrics: DashboardKpiMetrics;
  currencySymbol: string;
  onClick: (route: string) => void;
}

const COL_SPAN_CLASSES: Record<number, string> = {
  1: "col-span-1",
  2: "col-span-2",
  3: "col-span-2 md:col-span-3",
  4: "col-span-2 md:col-span-4",
  5: "col-span-2 md:col-span-4 lg:col-span-5",
  6: "col-span-2 md:col-span-4 lg:col-span-6",
};

const ROW_SPAN_CLASSES: Record<number, string> = {
  1: "row-span-1",
  2: "row-span-2",
  3: "row-span-3",
  4: "row-span-4",
  5: "row-span-5",
  6: "row-span-6",
};

function resolveSpan(tile: DashboardTileConfig): { cols: number; rows: number } {
  if (tile.colSpan && tile.rowSpan) return { cols: tile.colSpan, rows: tile.rowSpan };
  const match = /^(\d+)x(\d+)$/i.exec(tile.size || "");
  if (match) return { cols: Number(match[1]), rows: Number(match[2]) };
  if (tile.size === "wide") return { cols: 2, rows: 1 };
  if (tile.size === "large") return { cols: 2, rows: 2 };
  return { cols: 1, rows: 1 };
}

export function DashboardLiveTile({
  tile,
  metrics,
  currencySymbol,
  onClick,
}: DashboardLiveTileProps) {
  const colorClass = METRO_COLOR_CLASSES[tile.color] || METRO_COLOR_CLASSES.blue;
  const { cols, rows } = resolveSpan(tile);
  const colClass = COL_SPAN_CLASSES[Math.min(6, Math.max(1, cols))] || "col-span-1";
  const rowClass = ROW_SPAN_CLASSES[Math.min(6, Math.max(1, rows))] || "row-span-1";
  const isHero = cols >= 2 && rows >= 2;

  const metricValue = tile.metricKey ? metrics[tile.metricKey] : undefined;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onClick(tile.route)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick(tile.route);
        }
      }}
      className={`relative select-none rounded-md ${isHero ? "p-5" : "p-3.5"} h-full transition-all duration-150 cursor-pointer overflow-hidden border border-white/15 shadow-xs hover:shadow-md hover:brightness-105 active:scale-[0.98] flex flex-col justify-between ${colorClass} ${colClass} ${rowClass}`}
    >
      {/* Top Bar: Icon + Live Badge or Hotkey */}
      <div className="flex items-start justify-between gap-2">
        <div className="h-10 w-10 rounded-sm bg-white/15 flex items-center justify-center shrink-0">
          <DynamicIcon name={tile.icon} className="text-2xl text-white" />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          {tile.hotkey && (
            <kbd className="px-1.5 py-0.5 rounded-sm bg-black/25 text-[10px] font-mono font-bold tracking-wider uppercase border border-white/20 text-white">
              {tile.hotkey}
            </kbd>
          )}

          {tile.badgeType === "counter" && typeof metricValue === "number" && (
            <span className="px-2 py-0.5 rounded-sm bg-white/20 text-xs font-mono font-bold text-white border border-white/10">
              {metricValue}
            </span>
          )}

          {tile.badgeType === "currency" && typeof metricValue === "string" && (
            <span className="px-2 py-0.5 rounded-sm bg-white/20 text-xs font-mono font-bold text-white border border-white/10">
              {currencySymbol} {metricValue}
            </span>
          )}

          {tile.badgeType === "status" && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-black/20 text-[10px] font-medium text-white/90">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {tile.id === "printer"
                ? DASHBOARD_LABELS.CONNECTED_STATUS
                : DASHBOARD_LABELS.CONFIGURED_STATUS}
            </span>
          )}
        </div>
      </div>

      {/* Bottom Area: Large Metric / Title / Subtitle */}
      <div className="mt-auto pt-2">
        {(cols >= 2 || rows >= 2) && tile.metricKey && (
          <div className={`mb-1 font-black font-mono tracking-tight text-white/95 ${isHero ? "text-3xl" : "text-2xl"}`}>
            {tile.badgeType === "currency"
              ? `${currencySymbol} ${metricValue}`
              : metricValue}
          </div>
        )}
        <h3 className={`${isHero ? "text-base" : "text-sm"} font-bold text-white tracking-tight leading-snug drop-shadow-xs`}>
          {tile.title}
        </h3>
        <p className="text-[11px] text-white/80 line-clamp-1 mt-0.5">
          {tile.subtitle}
        </p>
      </div>

      {/* Windows 8 Subtle Hover Sheen */}
      <div className="absolute inset-0 bg-white/5 opacity-0 hover:opacity-100 pointer-events-none transition-opacity" />
    </div>
  );
}

