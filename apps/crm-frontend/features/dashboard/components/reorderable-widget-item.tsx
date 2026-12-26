"use client";

import * as React from "react";
import { AppIcon, DynamicIcon } from "@/components/ui/app-icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CustomSelect } from "@/components/ui/custom-select";
import { METRO_COLOR_CLASSES, TILE_SIZE_OPTIONS } from "../constants";
import type { DashboardTileConfig } from "../types";

export interface ReorderableWidgetItemProps {
  tile: DashboardTileConfig;
  index: number;
  total: number;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onRemove: (tileId: string) => void;
  onResize?: (tileId: string, colSpan: number, rowSpan: number) => void;
}

export function ReorderableWidgetItem({
  tile,
  index,
  total,
  onMoveUp,
  onMoveDown,
  onRemove,
  onResize,
}: ReorderableWidgetItemProps) {
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const colorClass = METRO_COLOR_CLASSES[tile.color] || METRO_COLOR_CLASSES.blue;
  const currentSize =
    tile.colSpan && tile.rowSpan
      ? `${tile.colSpan}x${tile.rowSpan}`
      : tile.size === "wide"
        ? "2x1"
        : tile.size === "large"
          ? "2x2"
          : /^\d+x\d+$/.test(tile.size)
            ? tile.size
            : "1x1";

  return (
    <div className="flex items-center justify-between gap-2 p-1.5 bg-card border border-border/80 rounded-md transition-all hover:border-primary/40">
      {/* Left: Position & Icon & Info */}
      <div className="flex items-center gap-2 min-w-0">
        <Badge
          variant="outline"
          className="h-5 w-5 p-0 flex items-center justify-center font-mono text-[10px] font-bold text-muted-foreground shrink-0 rounded-sm"
        >
          {index + 1}
        </Badge>

        <div
          className={`h-7 w-7 rounded-sm flex items-center justify-center text-white shrink-0 ${colorClass}`}
        >
          <DynamicIcon name={tile.icon} className="text-sm" />
        </div>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-foreground truncate">
              {tile.title}
            </span>
            {tile.hotkey && (
              <kbd className="px-1 rounded-xs bg-muted text-[9px] font-mono border border-border text-muted-foreground uppercase">
                {tile.hotkey}
              </kbd>
            )}
          </div>
          <span className="text-[10px] text-muted-foreground truncate leading-tight">
            {tile.subtitle}
          </span>
        </div>
      </div>

      {/* Right: Size Selector + Move Up / Move Down / Remove Actions */}
      <div className="flex items-center gap-1 shrink-0">
        {onResize && (
          <div className="w-28">
            <CustomSelect
              value={currentSize}
              options={TILE_SIZE_OPTIONS}
              onChange={(val) => {
                const [c, r] = val.split("x").map(Number);
                if (c && r) onResize(tile.id, c, r);
              }}
              className="h-6 text-[10px]"
            />
          </div>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isFirst}
          onClick={() => onMoveUp(index)}
          className="h-6 w-6 p-0 rounded-sm text-muted-foreground hover:text-foreground"
          title="Move up"
          aria-label={`Move ${tile.title} up`}
        >
          <AppIcon name="arrow_upward" className="text-xs" />
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isLast}
          onClick={() => onMoveDown(index)}
          className="h-6 w-6 p-0 rounded-sm text-muted-foreground hover:text-foreground"
          title="Move down"
          aria-label={`Move ${tile.title} down`}
        >
          <AppIcon name="arrow_downward" className="text-xs" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemove(tile.id)}
          className="h-7 w-7 p-0 rounded-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          title="Unpin widget"
          aria-label={`Unpin ${tile.title}`}
        >
          <AppIcon name="close" className="text-xs" />
        </Button>
      </div>
    </div>
  );
}

