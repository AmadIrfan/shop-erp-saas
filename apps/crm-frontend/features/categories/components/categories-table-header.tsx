"use client";

import React from "react";
import { TableHeader, TableRow, TableHead } from "@/components/ui/table";
import { CategoryTableHeaderFilter } from "./category-table-header-filter";
import {
  CATEGORY_STATUS_OPTIONS,
  CATEGORY_SCOPE_OPTIONS,
  CATEGORY_DATE_OPTIONS,
} from "../constants";

export interface CategoriesTableHeaderProps {
  statusFilter: string;
  onStatusChange: (val: string) => void;
  scopeFilter: string;
  onScopeChange: (val: string) => void;
  dateFilter: string;
  onDateChange: (val: string) => void;
  sortField?: string;
  sortDirection?: "asc" | "desc";
  onSortToggle?: (field: string) => void;
}

export function CategoriesTableHeader({
  statusFilter,
  onStatusChange,
  scopeFilter,
  onScopeChange,
  dateFilter,
  onDateChange,
  sortField = "order",
  sortDirection = "asc",
  onSortToggle,
}: CategoriesTableHeaderProps) {
  return (
    <TableHeader className="bg-muted/40 border-b border-border">
      <TableRow className="hover:bg-transparent h-8">
        <TableHead className="w-14 text-center py-1 px-2 text-[11px] font-bold text-foreground">
          Order
        </TableHead>

        <TableHead className="min-w-[200px] py-1 px-2">
          <CategoryTableHeaderFilter
            title="Category"
            options={[]}
            selectedValue=""
            onSelect={() => {}}
            onSort={() => onSortToggle?.("name")}
            isSorted={sortField === "name"}
            sortDirection={sortDirection}
          />
        </TableHead>

        <TableHead className="w-32 py-1 px-2">
          <CategoryTableHeaderFilter
            title="Scope"
            options={CATEGORY_SCOPE_OPTIONS}
            selectedValue={scopeFilter}
            onSelect={onScopeChange}
          />
        </TableHead>

        <TableHead className="w-20 py-1 px-2">
          <CategoryTableHeaderFilter
            title="Status"
            options={CATEGORY_STATUS_OPTIONS}
            selectedValue={statusFilter}
            onSelect={onStatusChange}
          />
        </TableHead>

        <TableHead className="w-24 py-1 px-2">
          <CategoryTableHeaderFilter
            title="Products"
            options={[]}
            selectedValue=""
            onSelect={() => {}}
            onSort={() => onSortToggle?.("products")}
            isSorted={sortField === "products"}
            sortDirection={sortDirection}
          />
        </TableHead>

        <TableHead className="min-w-[140px] py-1 px-2 text-[11px] font-bold text-foreground">
          Subcategories
        </TableHead>

        <TableHead className="w-24 py-1 px-2">
          <CategoryTableHeaderFilter
            title="Created"
            options={CATEGORY_DATE_OPTIONS}
            selectedValue={dateFilter}
            onSelect={onDateChange}
            onSort={() => onSortToggle?.("date")}
            isSorted={sortField === "date"}
            sortDirection={sortDirection}
          />
        </TableHead>

        <TableHead className="w-44 text-right py-1 px-2 text-[11px] font-bold text-foreground">
          Actions
        </TableHead>
      </TableRow>
    </TableHeader>
  );
}

