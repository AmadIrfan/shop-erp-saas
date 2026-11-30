"use client";

import React from "react";
import { SearchInput } from "@/components/ui/search-input";
import { FilterPopover } from "@/components/ui/filter-popover";
import { CustomSelect } from "@/components/ui/custom-select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import {
  CATEGORY_STATUS_OPTIONS,
  CATEGORY_SCOPE_OPTIONS,
  CATEGORY_DATE_OPTIONS,
} from "../constants";

export interface CategoriesToolbarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  statusFilter: string;
  onStatusChange: (val: string) => void;
  scopeFilter: string;
  onScopeChange: (val: string) => void;
  dateFilter: string;
  onDateChange: (val: string) => void;
  onResetFilters: () => void;
  onOpenAddCategory: () => void;
  filteredCount?: number;
  totalCount?: number;
}

export function CategoriesToolbar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  scopeFilter,
  onScopeChange,
  dateFilter,
  onDateChange,
  onResetFilters,
  onOpenAddCategory,
  filteredCount = 0,
  totalCount = 0,
}: CategoriesToolbarProps) {
  const activeFiltersCount =
    (statusFilter !== "ALL" ? 1 : 0) +
    (scopeFilter !== "ALL" ? 1 : 0) +
    (dateFilter !== "ALL" ? 1 : 0);

  const statusLabel = CATEGORY_STATUS_OPTIONS.find((o) => o.value === statusFilter)?.label;
  const scopeLabel = CATEGORY_SCOPE_OPTIONS.find((o) => o.value === scopeFilter)?.label;
  const dateLabel = CATEGORY_DATE_OPTIONS.find((o) => o.value === dateFilter)?.label;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 p-1.5 bg-card border border-border rounded-md shadow-2xs">
      {/* Left: Search, Filter Popover & Active Filter Chips */}
      <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
        <div className="w-56 sm:w-64 shrink-0">
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search categories & SKUs..."
            shortcut="Ctrl+K"
            countBadge={
              searchQuery.trim().length > 0
                ? { filtered: filteredCount, total: totalCount }
                : undefined
            }
            className="h-8 text-xs"
            inputClassName="h-8 text-xs"
          />
        </div>

        {/* 1 Combined Filter Popover */}
        <FilterPopover activeCount={activeFiltersCount} onReset={onResetFilters}>
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-muted-foreground">Status</span>
            <CustomSelect
              value={statusFilter}
              onChange={onStatusChange}
              options={CATEGORY_STATUS_OPTIONS}
              triggerClassName="h-8 text-xs bg-background"
            />
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-medium text-muted-foreground">Hierarchy Scope</span>
            <CustomSelect
              value={scopeFilter}
              onChange={onScopeChange}
              options={CATEGORY_SCOPE_OPTIONS}
              triggerClassName="h-8 text-xs bg-background"
            />
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-medium text-muted-foreground">Creation Date</span>
            <CustomSelect
              value={dateFilter}
              onChange={onDateChange}
              options={CATEGORY_DATE_OPTIONS}
              triggerClassName="h-8 text-xs bg-background"
            />
          </div>
        </FilterPopover>

        {/* Removable Active Filter Chips */}
        {[
          { key: "status", active: statusFilter !== "ALL", label: `Status: ${statusLabel}`, clear: () => onStatusChange("ALL") },
          { key: "scope", active: scopeFilter !== "ALL", label: `Scope: ${scopeLabel}`, clear: () => onScopeChange("ALL") },
          { key: "date", active: dateFilter !== "ALL", label: `Date: ${dateLabel}`, clear: () => onDateChange("ALL") },
        ]
          .filter((b) => b.active)
          .map((b) => (
            <Badge key={b.key} variant="secondary" className="h-6 px-1.5 text-[10px] font-normal gap-1 rounded-sm border border-border/60">
              <span>{b.label}</span>
              <button type="button" onClick={b.clear} className="text-muted-foreground hover:text-foreground ml-0.5">
                <GoogleIcon name="close" className="text-[10px]" />
              </button>
            </Badge>
          ))}

        {(activeFiltersCount > 0 || searchQuery.trim().length > 0) && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            className="h-6 px-1.5 text-[11px] text-muted-foreground hover:text-foreground rounded-xs"
          >
            Reset
          </Button>
        )}
      </div>

      {/* Right: + Add Category */}
      <Button
        type="button"
        size="sm"
        onClick={onOpenAddCategory}
        className="shrink-0"
      >
        <GoogleIcon name="add" className="text-sm" />
        <span>Add Category</span>
      </Button>
    </div>
  );
}
