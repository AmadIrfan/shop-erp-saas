"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";

export interface CategoriesTableFooterProps {
  totalCount: number;
  visibleCount: number;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  onLoadMore: () => void;
  hasMore: boolean;
}

const PAGE_SIZE_OPTIONS = [
  { value: "25", label: "25 rows" },
  { value: "50", label: "50 rows" },
  { value: "100", label: "100 rows" },
];

export function CategoriesTableFooter({
  totalCount,
  visibleCount,
  pageSize,
  onPageSizeChange,
  onLoadMore,
  hasMore,
}: CategoriesTableFooterProps) {
  return (
    <div className="flex items-center justify-between px-3 py-1.5 border-t border-border bg-card/40 text-xs text-muted-foreground select-none">
      {/* Left: Showing range */}
      <div>
        Showing{" "}
        <strong className="text-foreground">
          {totalCount === 0 ? 0 : 1}–{Math.min(visibleCount, totalCount)}
        </strong>{" "}
        of <strong className="text-foreground">{totalCount}</strong> categories
      </div>

      {/* Center: Load more if hasMore */}
      <div className="flex items-center gap-2">
        {hasMore && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onLoadMore}
            className="h-6 px-2 text-[11px] text-primary hover:text-primary hover:bg-primary/10 rounded-xs font-medium"
          >
            Load more (+{pageSize})
          </Button>
        )}
      </div>

      {/* Right: Page Size Selector */}
      <div className="flex items-center gap-1.5">
        <span className="text-[11px]">Per page:</span>
        <div className="w-24">
          <CustomSelect
            value={String(pageSize)}
            onChange={(val) => onPageSizeChange(Number(val))}
            options={PAGE_SIZE_OPTIONS}
            triggerClassName="h-6 text-[11px] py-0 px-2 bg-background border-border"
          />
        </div>
      </div>
    </div>
  );
}

