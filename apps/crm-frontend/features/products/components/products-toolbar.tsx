"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { SearchInput } from "@/components/ui/search-input";
import { FilterPopover } from "@/components/ui/filter-popover";
import { CustomSelect, type SelectOption } from "@/components/ui/custom-select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";
import type { CategoryItem } from "../types";

export interface ProductsToolbarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedCategoryId: string;
  onCategoryChange: (catId: string) => void;
  selectedLocationId: string;
  onLocationChange: (locId: string) => void;
  categories: CategoryItem[];
  locations: Array<{ id: string; name: string; code: string }>;
  onOpenAddProduct: () => void;
  onOpenBulkImport?: () => void;
  onOpenCategories?: () => void;
  filteredCount?: number;
  totalCount?: number;
}

export function ProductsToolbar({
  searchQuery,
  onSearchChange,
  selectedCategoryId,
  onCategoryChange,
  selectedLocationId,
  onLocationChange,
  locations,
  onOpenAddProduct,
  onOpenBulkImport,
  categories,
  filteredCount = 0,
  totalCount = 0,
}: ProductsToolbarProps) {
  const categoryOptions = useMemo<SelectOption[]>(
    () => [
      { value: "ALL", label: "All Categories", icon: "category" },
      ...categories.map((c) => ({
        value: c.id,
        label: c.name,
        icon: c.icon || "category",
      })),
    ],
    [categories]
  );

  const locationOptions = useMemo<SelectOption[]>(
    () => [
      { value: "ALL", label: "All Godowns & Counters", icon: "warehouse" },
      ...locations.map((loc) => ({
        value: loc.id,
        label: loc.name,
        icon: "warehouse",
      })),
    ],
    [locations]
  );

  const activeFiltersCount =
    (selectedCategoryId !== "ALL" ? 1 : 0) +
    (selectedLocationId !== "ALL" ? 1 : 0);

  const categoryLabel = categoryOptions.find((o) => o.value === selectedCategoryId)?.label;
  const locationLabel = locationOptions.find((o) => o.value === selectedLocationId)?.label;

  const handleReset = () => {
    onCategoryChange("ALL");
    onLocationChange("ALL");
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 p-1.5 bg-card border border-border rounded-md shadow-2xs">
      {/* Left: Search, Combined Filter Popover & Active Filter Chips */}
      <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
        <div className="w-56 sm:w-64 shrink-0">
          <SearchInput
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search name, SKU, barcode..."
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
        <FilterPopover activeCount={activeFiltersCount} onReset={handleReset}>
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-muted-foreground">Category</span>
            <CustomSelect
              value={selectedCategoryId}
              onChange={onCategoryChange}
              options={categoryOptions}
              triggerClassName="h-8 text-xs bg-background"
            />
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-medium text-muted-foreground">Godown Location</span>
            <CustomSelect
              value={selectedLocationId}
              onChange={onLocationChange}
              options={locationOptions}
              triggerClassName="h-8 text-xs bg-background"
            />
          </div>
        </FilterPopover>

        {/* Removable Active Filter Chips */}
        {[
          { key: "cat", active: selectedCategoryId !== "ALL", label: `Category: ${categoryLabel}`, clear: () => onCategoryChange("ALL") },
          { key: "loc", active: selectedLocationId !== "ALL", label: `Location: ${locationLabel}`, clear: () => onLocationChange("ALL") },
        ]
          .filter((b) => b.active)
          .map((b) => (
            <Badge key={b.key} variant="secondary" className="h-6 px-1.5 text-[10px] font-normal gap-1 rounded-sm border border-border/60">
              <span>{b.label}</span>
              <Button type="button" variant="ghost" size="icon" onClick={b.clear} className="h-4 w-4">
                <GoogleIcon name="close" className="text-[10px]" />
              </Button>
            </Badge>
          ))}

        {(activeFiltersCount > 0 || searchQuery.trim().length > 0) && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              handleReset();
              onSearchChange("");
            }}
            className="h-6 px-1.5 text-[11px] text-muted-foreground hover:text-foreground rounded-xs"
          >
            Reset
          </Button>
        )}
      </div>

      {/* Right: Category Page, Import CSV & Add Product */}
      <div className="flex items-center gap-1.5">
        <Link href={ROUTES.CATEGORIES}>
          <Button type="button" variant="outline" size="sm">
            <GoogleIcon name="category" className="text-xs" />
            <span className="hidden sm:inline">Categories</span>
          </Button>
        </Link>

        {onOpenBulkImport && (
          <Button type="button" variant="outline" size="sm" onClick={onOpenBulkImport} title="Import CSV (F4)">
            <GoogleIcon name="upload_file" className="text-xs" />
            <span className="hidden sm:inline">Import CSV</span>
            <kbd className="hidden md:inline px-1 py-0 text-[9px] font-mono rounded-sm bg-muted border border-border ml-0.5">F4</kbd>
          </Button>
        )}

        <Button
          type="button"
          size="sm"
          onClick={onOpenAddProduct}
          className="shrink-0"
        >
          <GoogleIcon name="add" className="text-sm" />
          <span>Add Product</span>
        </Button>
      </div>
    </div>
  );
}
