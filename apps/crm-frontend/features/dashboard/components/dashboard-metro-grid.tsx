"use client";

import * as React from "react";
import { DashboardLiveTile } from "./dashboard-live-tile";
import { DashboardAddTile } from "./dashboard-add-tile";
import type { DashboardTileConfig, DashboardKpiMetrics } from "../types";

export interface DashboardMetroGridProps {
  tiles: DashboardTileConfig[];
  metrics: DashboardKpiMetrics;
  currencySymbol: string;
  onTileClick: (route: string) => void;
  onOpenConfigure: () => void;
}

export function DashboardMetroGrid({
  tiles,
  metrics,
  currencySymbol,
  onTileClick,
  onOpenConfigure,
}: DashboardMetroGridProps) {
  return (
    <div className="w-full">
      {/* Seamless Windows 8 Metro Tile Grid with [+] Add Tiles Card */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 auto-rows-[140px]">
        {tiles.map((tile) => (
          <DashboardLiveTile
            key={tile.id}
            tile={tile}
            metrics={metrics}
            currencySymbol={currencySymbol}
            onClick={onTileClick}
          />
        ))}

        {/* [+] Interactive Add & Configure Tiles Grid Card */}
        <DashboardAddTile onClick={onOpenConfigure} />
      </div>
    </div>
  );
}
