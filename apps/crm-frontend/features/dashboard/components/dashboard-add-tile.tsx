"use client";

import * as React from "react";
import { AppIcon } from "@/components/ui/app-icon";
import { DASHBOARD_LABELS } from "../constants";

export interface DashboardAddTileProps {
  onClick: () => void;
}

export function DashboardAddTile({ onClick }: DashboardAddTileProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className="relative select-none rounded-md p-4 transition-all duration-150 cursor-pointer overflow-hidden border-2 border-dashed border-primary/30 hover:border-primary/60 bg-primary/5 hover:bg-primary/10 active:scale-[0.98] flex flex-col justify-between col-span-1 min-h-[140px] shadow-xs group"
    >
      {/* Top Bar: Plus Icon */}
      <div className="flex items-start justify-between">
        <div className="h-10 w-10 rounded-sm bg-primary/15 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
          <AppIcon name="add" className="text-2xl" />
        </div>

        <kbd className="px-1.5 py-0.5 rounded-sm bg-muted border border-border text-[10px] font-mono text-muted-foreground">
          [+]
        </kbd>
      </div>

      {/* Bottom Area: Label */}
      <div className="mt-auto pt-2">
        <h3 className="text-sm font-bold text-foreground tracking-tight leading-snug group-hover:text-primary transition-colors">
          {DASHBOARD_LABELS.ADD_TILE_TITLE}
        </h3>
        <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
          {DASHBOARD_LABELS.ADD_TILE_SUBTITLE}
        </p>
      </div>
    </div>
  );
}

