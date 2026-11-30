"use client";

import * as React from "react";
import { AppIcon } from "@/components/ui/app-icon";
import { METRO_COLOR_CLASSES, DASHBOARD_LABELS } from "../constants";
import type { DashboardTileConfig, DashboardKpiMetrics } from "../types";

export interface DashboardLiveTileProps {
  tile: DashboardTileConfig;
  metrics: DashboardKpiMetrics;
  currencySymbol: string;
  onClick: (route: string) => void;
}

export function DashboardLiveTile({
  tile,
  metrics,
  currencySymbol,
  onClick,
}: DashboardLiveTileProps) {
  const colorClass = METRO_COLOR_CLASSES[tile.color] || METRO_COLOR_CLASSES.blue;
  const isWide = tile.size === "wide";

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
      className={`relative select-none rounded-md p-4 transition-all duration-150 cursor-pointer overflow-hidden border border-white/15 shadow-xs hover:shadow-md hover:brightness-105 active:scale-[0.98] flex flex-col justify-between ${colorClass} ${
        isWide ? "col-span-2 min-h-[140px]" : "col-span-1 min-h-[140px]"
      }`}
    >
      {/* Top Bar: Icon + Live Badge or Hotkey */}
      <div className="flex items-start justify-between gap-2">
        <div className="h-10 w-10 rounded-sm bg-white/15 flex items-center justify-center shrink-0">
          <AppIcon name={tile.icon} className="text-2xl text-white" />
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
        {isWide && tile.metricKey && (
          <div className="mb-1 text-2xl font-black font-mono tracking-tight text-white/95">
            {tile.badgeType === "currency"
              ? `${currencySymbol} ${metricValue}`
              : metricValue}
          </div>
        )}
        <h3 className="text-sm font-bold text-white tracking-tight leading-snug drop-shadow-xs">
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

