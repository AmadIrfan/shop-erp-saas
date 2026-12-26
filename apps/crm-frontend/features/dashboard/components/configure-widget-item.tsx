"use client";

import * as React from "react";
import { AppIcon, DynamicIcon } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { METRO_COLOR_CLASSES } from "../constants";
import type { DashboardTileConfig } from "../types";

export interface ConfigureWidgetItemProps {
  tile: DashboardTileConfig;
  isSelected: boolean;
  onToggle: (tileId: string) => void;
}

export function ConfigureWidgetItem({
  tile,
  isSelected,
  onToggle,
}: ConfigureWidgetItemProps) {
  const colorClass = METRO_COLOR_CLASSES[tile.color];

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onToggle(tile.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle(tile.id);
        }
      }}
      className={`p-2 rounded-md border transition-all cursor-pointer flex items-center justify-between gap-2.5 select-none ${
        isSelected
          ? "border-primary/50 bg-primary/5"
          : "border-border bg-card/60 hover:bg-muted/40 opacity-80"
      }`}
    >
      {/* Left: Tile Preview Icon + Details */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`h-7 w-7 rounded-sm flex items-center justify-center shrink-0 ${colorClass}`}
        >
          <DynamicIcon name={tile.icon} className="text-base text-white" />
        </div>

        <div className="min-w-0 text-left">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-foreground truncate">
              {tile.title}
            </span>
            <Badge
              variant="outline"
              className="text-[9px] font-mono px-1 py-0 rounded-sm border-border text-muted-foreground uppercase"
            >
              {tile.size === "wide" ? "2x1" : "1x1"}
            </Badge>
            {tile.hotkey && (
              <kbd className="px-1 rounded-sm bg-muted border border-border text-[9px] font-mono text-muted-foreground">
                {tile.hotkey}
              </kbd>
            )}
          </div>
          <p className="text-[10px] text-muted-foreground truncate leading-tight">
            {tile.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Checkbox / Toggle indicator */}
      <div className="shrink-0 flex items-center">
        <div
          className={`h-4 w-4 rounded-sm border flex items-center justify-center transition-colors ${
            isSelected
              ? "bg-primary border-primary text-primary-foreground"
              : "border-border bg-background"
          }`}
        >
          {isSelected && <AppIcon name="check" className="text-xs font-bold" />}
        </div>
      </div>
    </div>
  );
}

