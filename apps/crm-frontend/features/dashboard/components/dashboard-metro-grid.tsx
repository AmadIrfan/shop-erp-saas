"use client";

import * as React from "react";
import { DashboardLiveTile } from "./dashboard-live-tile";
import { DashboardAddTile } from "./dashboard-add-tile";
import type { DashboardTileConfig, DashboardKpiMetrics } from "../types";

export interface DashboardMetroGridProps {
  tiles: DashboardTileConfig[];
  metrics: DashboardKpiMetrics;
  currencySymbol: string;
  isLoading?: boolean;
  onTileClick: (route: string) => void;
  onOpenConfigure: () => void;
}

export function DashboardMetroGrid({
  tiles,
  metrics,
  currencySymbol,
  isLoading = false,
  onTileClick,
  onOpenConfigure,
}: DashboardMetroGridProps) {
  return (
    <div className="w-full">
      {/* Seamless Dense Bento / Metro Grid with [+] Add Tiles Card */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 auto-rows-[116px] grid-flow-dense">
        {isLoading
          ? Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-md bg-muted/50 animate-pulse border border-border/50 p-3 flex flex-col justify-between"
              >
                <div className="h-6 w-6 rounded-sm bg-muted-foreground/20" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-20 rounded-sm bg-muted-foreground/25" />
                  <div className="h-2.5 w-14 rounded-sm bg-muted-foreground/15" />
                </div>
              </div>
            ))
          : tiles.map((tile) => (
              <DashboardLiveTile
                key={tile.id}
                tile={tile}
                metrics={metrics}
                currencySymbol={currencySymbol}
                onClick={onTileClick}
              />
            ))}

        {/* [+] Interactive Add & Configure Tiles Grid Card */}
        {!isLoading && <DashboardAddTile onClick={onOpenConfigure} />}
      </div>
    </div>
  );
}
