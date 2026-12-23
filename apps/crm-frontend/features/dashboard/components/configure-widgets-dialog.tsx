"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { AppIcon } from "@/components/ui/app-icon";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfigureWidgetItem } from "./configure-widget-item";
import { ReorderableWidgetItem } from "./reorderable-widget-item";
import { DASHBOARD_LABELS } from "../constants";
import type { DashboardTileConfig } from "../types";

export interface ConfigureWidgetsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  pendingTileIds: string[];
  allTiles?: DashboardTileConfig[];
  onToggleTile: (tileId: string) => void;
  onMoveTileUp: (index: number) => void;
  onMoveTileDown: (index: number) => void;
  onSelectAll: () => void;
  onResetMinimal: () => void;
  onSave: () => void;
  onResizeTile?: (tileId: string, colSpan: number, rowSpan: number) => void;
  isSaving: boolean;
}

export function ConfigureWidgetsDialog({
  isOpen,
  onClose,
  pendingTileIds,
  allTiles = [],
  onToggleTile,
  onMoveTileUp,
  onMoveTileDown,
  onSelectAll,
  onResetMinimal,
  onSave,
  onResizeTile,
  isSaving,
}: ConfigureWidgetsDialogProps) {
  const [filter, setFilter] = React.useState<string>("");

  const filteredCatalog = React.useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return allTiles;
    return allTiles.filter(
      (tile) =>
        tile.title.toLowerCase().includes(q) ||
        tile.subtitle.toLowerCase().includes(q) ||
        tile.id.toLowerCase().includes(q) ||
        tile.hotkey?.toLowerCase().includes(q)
    );
  }, [allTiles, filter]);

  const orderedPinnedTiles = React.useMemo(() => {
    return pendingTileIds
      .map((id) => allTiles.find((t) => t.id === id))
      .filter((t): t is DashboardTileConfig => Boolean(t));
  }, [allTiles, pendingTileIds]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md max-h-[95vh] flex flex-col p-4 rounded-md gap-2">
        <DialogHeader className="pb-2 border-b border-border space-y-0.5">
          <div className="flex items-center gap-2">
            <AppIcon name="dashboard_customize" className="text-primary text-lg" />
            <DialogTitle className="text-sm font-bold">
              {DASHBOARD_LABELS.DIALOG_TITLE}
            </DialogTitle>
          </div>
          <DialogDescription className="text-[11px] text-muted-foreground">
            Pin widgets and set their order on your dashboard.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="reorder" className="w-full flex-1 flex flex-col overflow-hidden">
          <TabsList className="grid w-full grid-cols-2 h-8">
            <TabsTrigger value="reorder" className="text-xs h-7">
              Reorder ({pendingTileIds.length})
            </TabsTrigger>
            <TabsTrigger value="select" className="text-xs h-7">
              Select & Pin ({allTiles.length})
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Reorder Pinned */}
          <TabsContent value="reorder" className="flex-1 overflow-y-auto space-y-1.5 pr-1 pt-2 max-h-[52vh]">
            {orderedPinnedTiles.length === 0 ? (
              <EmptyState
                size="sm"
                icon="widgets"
                title="No Widgets Pinned"
                description="Switch to the &quot;Select & Pin&quot; tab to choose widgets for your dashboard."
              />
            ) : (
              orderedPinnedTiles.map((tile, idx) => (
                <ReorderableWidgetItem
                  key={tile.id}
                  tile={tile}
                  index={idx}
                  total={orderedPinnedTiles.length}
                  onMoveUp={onMoveTileUp}
                  onMoveDown={onMoveTileDown}
                  onRemove={onToggleTile}
                  onResize={onResizeTile}
                />
              ))
            )}
          </TabsContent>

          {/* Tab 2: Select & Pin Catalog */}
          <TabsContent value="select" className="flex-1 flex flex-col overflow-hidden">
            <div className="py-1.5 flex items-center justify-between gap-2">
              <div className="flex-1">
                <SearchInput
                  value={filter}
                  onChange={setFilter}
                  onClear={() => setFilter("")}
                  placeholder="Filter widgets..."
                  className="h-7 text-xs bg-muted/40"
                  inputClassName="h-7 text-xs"
                />
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Button type="button" variant="outline" size="sm" onClick={onResetMinimal} className="text-[11px] h-7 px-2 rounded-md">
                  {DASHBOARD_LABELS.RESET_TILES_BTN}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={onSelectAll} className="text-[11px] h-7 px-2 rounded-md">
                  {DASHBOARD_LABELS.SELECT_ALL_BTN}
                </Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-[46vh]">
              {filteredCatalog.map((tile) => (
                <ConfigureWidgetItem
                  key={tile.id}
                  tile={tile}
                  isSelected={pendingTileIds.includes(tile.id)}
                  onToggle={onToggleTile}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Footer Actions */}
        <DialogFooter className="pt-2.5 border-t border-border flex items-center justify-between sm:justify-between w-full">
          <span className="text-[11px] font-mono text-muted-foreground">
            {pendingTileIds.length}/{allTiles.length} active
          </span>

          <div className="flex items-center gap-1.5">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSaving} className="text-xs h-7 px-2.5 rounded-md">
              Cancel
            </Button>
            <Button type="button" variant="default" size="sm" onClick={onSave} disabled={isSaving || pendingTileIds.length === 0} className="text-xs h-7 px-3 rounded-md font-semibold">
              {isSaving ? "Saving..." : "Save Layout"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
