"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { ROUTES } from "@/lib/routes";
import { CategoriesToolbar } from "./categories-toolbar";
import { CategoriesTable } from "./categories-table";
import { CategoriesActivitiesView } from "./categories-activities-view";
import { CategoryFormDialog } from "./category-form-dialog";
import { useCategoriesHandlers } from "../handlers/use-categories-handlers";
import { useEntityShortcuts } from "@/features/shortcuts";
import { fetchCategoriesAction, fetchAllCategoryActivitiesAction } from "../actions";
import { filterAndSortCategories } from "../lib/category-filters";
import type { CategoryItem, CategoryActivityItem } from "../types";

export interface CategoriesViewProps {
  initialCategories: CategoryItem[];
}

interface CategoriesViewState {
  categories: CategoryItem[];
  activities: CategoryActivityItem[];
  isRefreshing: boolean;
  isLoadingActivities: boolean;
  mountedAt: number;
}

export function CategoriesView({ initialCategories }: CategoriesViewProps) {
  const [viewState, setViewState] = useState<CategoriesViewState>(() => ({
    categories: initialCategories,
    activities: [],
    isRefreshing: false,
    isLoadingActivities: false,
    mountedAt: Date.now(),
  }));

  const handleRefresh = useCallback(async () => {
    setViewState((prev) => ({ ...prev, isRefreshing: true }));
    const res = await fetchCategoriesAction({ includeInactive: true, includeDeleted: true });
    setViewState((p) => ({ ...p, categories: res.success && res.data ? res.data : [], isRefreshing: false }));
  }, []);

  const handleLoadActivities = useCallback(async () => {
    setViewState((p) => ({ ...p, isLoadingActivities: true }));
    const res = await fetchAllCategoryActivitiesAction(100);
    setViewState((p) => ({
      ...p,
      activities: res.success && res.data ? res.data : [],
      isLoadingActivities: false,
    }));
  }, []);

  const handlers = useCategoriesHandlers({ categories: viewState.categories, onRefresh: handleRefresh });
  const { state } = handlers;
  useEntityShortcuts({ onNew: () => handlers.handleOpenAdd(), onRefresh: handleRefresh });

  useEffect(() => {
    let isSubscribed = true;
    if (state.viewMode === "activities" && viewState.activities.length === 0) {
      void fetchAllCategoryActivitiesAction(100).then((res) => {
        if (!isSubscribed) return;
        setViewState((p) => ({
          ...p,
          activities: res.success && res.data ? res.data : [],
          isLoadingActivities: false,
        }));
      });
    }
    return () => {
      isSubscribed = false;
    };
  }, [state.viewMode, viewState.activities.length]);

  const filteredCategories = useMemo(
    () => filterAndSortCategories(viewState.categories, state, viewState.mountedAt),
    [viewState.categories, viewState.mountedAt, state]
  );

  return (
    <div className="space-y-2 w-full">
      {/* High-density view switcher & count bar */}
      <div className="flex items-center justify-between pb-0.5 flex-wrap gap-2">
        <div className="flex items-center gap-1.5">
          <PageBackButton href={ROUTES.HOME} label="Dashboard" />
          <Badge variant="outline" className="text-[10px] py-0 px-1.5 font-mono text-muted-foreground">
            {viewState.categories.length} categories
          </Badge>
          <span className="text-muted-foreground text-xs">•</span>
          <span className="text-[11px] font-mono text-muted-foreground">
            Showing <strong>{filteredCategories.length}</strong> items
          </span>
        </div>

        {/* View Toggle: Categories Table vs All Activities Feed */}
        <div className="flex items-center bg-muted/60 p-0.5 rounded-md border border-border">
          <Button
            type="button"
            size="sm"
            variant={state.viewMode === "activities" ? "ghost" : "default"}
            onClick={() => handlers.handleViewModeChange("table")}
            className="h-6 text-[11px] px-2.5 py-0 rounded-sm font-medium gap-1"
          >
            <GoogleIcon name="table_chart" className="text-xs" />
            <span>Catalog ({filteredCategories.length})</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant={state.viewMode === "activities" ? "default" : "ghost"}
            onClick={() => handlers.handleViewModeChange("activities")}
            className="h-6 text-[11px] px-2.5 py-0 rounded-sm font-medium gap-1"
          >
            <GoogleIcon name="history" className="text-xs" />
            <span>Activity Trail</span>
          </Button>
        </div>
      </div>

      {state.viewMode === "activities" ? (
        <CategoriesActivitiesView
          activities={viewState.activities}
          isLoading={viewState.isLoadingActivities}
          onRefresh={handleLoadActivities}
        />
      ) : (
        <>
          <CategoriesToolbar
            searchQuery={state.searchQuery} onSearchChange={handlers.handleSearchChange}
            statusFilter={state.statusFilter} onStatusChange={handlers.handleStatusChange}
            scopeFilter={state.scopeFilter} onScopeChange={handlers.handleScopeChange}
            dateFilter={state.dateFilter} onDateChange={handlers.handleDateChange}
            onResetFilters={handlers.handleResetFilters}
            onOpenAddCategory={() => handlers.handleOpenAdd()}
            filteredCount={filteredCategories.length} totalCount={viewState.categories.length}
          />

          <CategoriesTable
            categories={filteredCategories} isLoading={viewState.isRefreshing}
            statusFilter={state.statusFilter} onStatusChange={handlers.handleStatusChange}
            scopeFilter={state.scopeFilter} onScopeChange={handlers.handleScopeChange}
            dateFilter={state.dateFilter} onDateChange={handlers.handleDateChange}
            sortField={state.sortField} sortDirection={state.sortDirection}
            onSortToggle={handlers.handleSortToggle} onEdit={handlers.handleOpenEdit}
            onAddSubcategory={handlers.handleOpenAdd} onReorder={handlers.handleReorder}
            onToggleStatus={handlers.handleToggleStatus} onRestore={handlers.handleRestore}
          />
        </>
      )}

      <CategoryFormDialog
        isOpen={state.isModalOpen}
        onClose={handlers.handleCloseModal}
        editingCategory={state.editingCategory}
        categories={viewState.categories}
        onSave={handlers.handleSave}
        onImportSubcategories={handlers.handleImportSubcategories}
      />
    </div>
  );
}
