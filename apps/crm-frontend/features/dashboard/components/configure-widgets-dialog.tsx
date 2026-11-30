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
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-6 rounded-md">
        <DialogHeader className="pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <AppIcon name="dashboard_customize" className="text-primary text-xl" />
            <DialogTitle className="text-base font-bold">
              {DASHBOARD_LABELS.DIALOG_TITLE}
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-muted-foreground mt-1">
            Pin widgets and change their exact order on your POS terminal dashboard.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="reorder" className="w-full flex-1 flex flex-col overflow-hidden py-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="reorder" className="text-xs">
              Reorder Layout ({pendingTileIds.length})
            </TabsTrigger>
            <TabsTrigger value="select" className="text-xs">
              Select & Pin ({allTiles.length})
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Reorder Pinned */}
          <TabsContent value="reorder" className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[260px] max-h-[46vh]">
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
                />
              ))
            )}
          </TabsContent>

          {/* Tab 2: Select & Pin Catalog */}
          <TabsContent value="select" className="flex-1 flex flex-col overflow-hidden">
            <div className="py-2 flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <div className="w-full sm:max-w-xs">
                <SearchInput
                  value={filter}
                  onChange={setFilter}
                  onClear={() => setFilter("")}
                  placeholder="Filter widgets..."
                  className="h-8 text-xs bg-muted/40"
                  inputClassName="h-8 text-xs"
                />
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <Button type="button" variant="outline" size="sm" onClick={onResetMinimal} className="text-xs h-8 rounded-md">
                  {DASHBOARD_LABELS.RESET_TILES_BTN}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={onSelectAll} className="text-xs h-8 rounded-md">
                  {DASHBOARD_LABELS.SELECT_ALL_BTN}
                </Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[220px] max-h-[38vh]">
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
        <DialogFooter className="pt-3 border-t border-border flex items-center justify-between sm:justify-between w-full">
          <span className="text-xs font-mono text-muted-foreground">
            {pendingTileIds.length} of {allTiles.length} widgets active
          </span>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSaving} className="text-xs h-8 rounded-md">
              Cancel
            </Button>
            <Button type="button" variant="default" size="sm" onClick={onSave} disabled={isSaving || pendingTileIds.length === 0} className="text-xs h-8 rounded-md font-semibold shadow-xs">
              {isSaving ? "Saving to Database..." : "Save Layout to DB"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
