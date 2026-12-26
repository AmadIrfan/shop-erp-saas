"use client";

import * as React from "react";
import { DashboardSearchBar } from "./dashboard-search-bar";
import { DashboardMetroGrid } from "./dashboard-metro-grid";
import { DashboardInProgressWidget } from "./dashboard-inprogress-widget";
import { ConfigureWidgetsDialog } from "./configure-widgets-dialog";
import { DashboardTrashDialog } from "./dashboard-trash-dialog";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/app-icon";
import { AppTourOverlay, TourTriggerButton, useAppTour } from "@/features/tour";
import { useDashboardHandlers } from "../handlers/use-dashboard-handlers";

export interface StoreDashboardViewProps {
  initialTileIds?: string[];
}

export function StoreDashboardView({ initialTileIds }: StoreDashboardViewProps) {
  const {
    state,
    visibleTiles,
    isSavingTiles,
    handleTileClick,
    handleSearchChange,
    handleOpenConfigure,
    handleCloseConfigure,
    handleOpenTrash,
    handleCloseTrash,
    handleToggleTile,
    handleMoveTileUp,
    handleMoveTileDown,
    handleSelectAllTiles,
    handleResetMinimalTiles,
    handleSaveConfiguredTiles,
    handleResizeTile,
  } = useDashboardHandlers({ initialTileIds });

  const currencySymbol = state.store?.currencySymbol || "Rs";
  const tour = useAppTour("dashboard");

  return (
    <div className="max-w-5xl mx-auto w-full py-3 space-y-3">
      {/* 1. Search & Overview Status Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div data-tour="dashboard-search" className="w-full sm:w-auto flex-1">
          <DashboardSearchBar
            value={state.searchFilter}
            onChange={handleSearchChange}
            filteredCount={visibleTiles.length}
            totalCount={state.allTiles.length}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <TourTriggerButton onClick={tour.startTour} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleOpenTrash}
            className="text-xs h-8 rounded-md gap-1.5 border-border hover:bg-destructive/10 hover:border-destructive/40 text-muted-foreground hover:text-destructive cursor-pointer"
            title="Recycle bin & soft-deleted items"
          >
            <AppIcon name="delete" className="text-sm" />
            <span>Trash &amp; Undo</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            data-tour="dashboard-customize"
            onClick={handleOpenConfigure}
            className="text-xs h-8 rounded-md gap-1.5 border-border hover:bg-primary/10 hover:border-primary/40 cursor-pointer"
          >
            <AppIcon name="swap_vert" className="text-sm text-primary" />
            <span>Reorder & Customize</span>
          </Button>
        </div>
      </div>

      {/* 2. Seamless Windows 8 Metro Grid with [+] Add Tiles */}
      <div data-tour="dashboard-grid">
        <DashboardMetroGrid
          tiles={visibleTiles}
          metrics={state.metrics}
          currencySymbol={currencySymbol}
          isLoading={state.isLoading}
          onTileClick={handleTileClick}
          onOpenConfigure={handleOpenConfigure}
        />
      </div>

      {/* 3. Bottom-Left In-Progress Notifications (shown only when triggered) */}
      <DashboardInProgressWidget
        currencySymbol={currencySymbol}
        lowStockCount={state.metrics.lowStockCount}
        onNavigate={handleTileClick}
      />

      {/* 3. [+] Configure Widgets Modal Dialog with Reorder controls */}
      <ConfigureWidgetsDialog
        isOpen={state.isConfigureDialogOpen}
        onClose={handleCloseConfigure}
        pendingTileIds={state.pendingTileIds}
        allTiles={state.allTiles}
        onToggleTile={handleToggleTile}
        onMoveTileUp={handleMoveTileUp}
        onMoveTileDown={handleMoveTileDown}
        onSelectAll={handleSelectAllTiles}
        onResetMinimal={handleResetMinimalTiles}
        onSave={handleSaveConfiguredTiles}
        onResizeTile={handleResizeTile}
        isSaving={isSavingTiles}
      />

      {/* 4. Recycle Bin & Soft-Deleted Items Dialog */}
      <DashboardTrashDialog
        isOpen={state.isTrashOpen}
        onClose={handleCloseTrash}
      />

      <AppTourOverlay isOpen={tour.isOpen} steps={tour.steps} stepIndex={tour.stepIndex} onNext={tour.nextStep} onPrev={tour.prevStep} onSkip={tour.skipTour} />
    </div>
  );
}
