"use client";

import * as React from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "./table";
import { TableSkeleton } from "./table-skeleton";
import { EmptyState } from "./empty-state";
import { Button } from "./button";
import { GoogleIcon } from "./google-icon";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "./dropdown-menu";
import { cn } from "../lib/utils";

export interface DataTableFilterOption {
  value: string;
  label: string;
}

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right" | "center";
  className?: string;
  headerFilter?: {
    value: string;
    options: DataTableFilterOption[];
    onChange: (value: string) => void;
  };
  render: (row: T, index: number) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: Array<DataTableColumn<T>>;
  data: T[];
  keyExtractor: (row: T, index: number) => string;
  isLoading?: boolean;
  skeletonRows?: number;
  emptyState?: {
    icon?: string;
    title: string;
    description?: string;
  };
  onRowClick?: (row: T, index: number) => void;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  skeletonRows = 5,
  emptyState,
  onRowClick,
  className,
}: DataTableProps<T>) {
  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 h-9 border-b border-border">
            {columns.map((col, colIdx) => {
              const alignCls = col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left";
              const edgeCls = colIdx === 0 ? "pl-3" : colIdx === columns.length - 1 ? "pr-3" : "";
              const filterActive = Boolean(col.headerFilter?.value);
              return (
                <TableHead key={col.key} className={cn("h-9 py-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap", alignCls, edgeCls, col.className)}>
                  {col.headerFilter ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button type="button" variant="ghost" size="sm" className={cn("h-6 px-1.5 -ml-1.5 text-[11px] font-bold uppercase tracking-wider gap-1", filterActive && "text-primary")}>
                          <span>{col.header}</span>
                          <GoogleIcon name={filterActive ? "filter_alt" : "arrow_drop_down"} className="text-xs" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuItem onClick={() => col.headerFilter!.onChange("")} className="text-xs cursor-pointer">
                          All ({col.header})
                        </DropdownMenuItem>
                        {col.headerFilter.options.map((opt) => (
                          <DropdownMenuItem
                            key={opt.value}
                            onClick={() => col.headerFilter!.onChange(col.headerFilter!.value === opt.value ? "" : opt.value)}
                            className={cn("text-xs cursor-pointer", col.headerFilter!.value === opt.value && "font-bold text-primary")}
                          >
                            {opt.label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    col.header
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableSkeleton rows={skeletonRows} cols={columns.length} />
          ) : data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="p-0">
                <EmptyState
                  icon={emptyState?.icon || "inbox"}
                  title={emptyState?.title || "No records found"}
                  description={emptyState?.description}
                />
              </TableCell>
            </TableRow>
          ) : (
            data.map((row, idx) => (
              <TableRow
                key={keyExtractor(row, idx)}
                onClick={onRowClick ? () => onRowClick(row, idx) : undefined}
                className={cn("h-9 text-xs border-b border-border/50 hover:bg-muted/40 transition-colors", onRowClick && "cursor-pointer")}
              >
                {columns.map((col, colIdx) => {
                  const alignCls = col.align === "right" ? "text-right tabular-nums" : col.align === "center" ? "text-center" : "text-left";
                  const edgeCls = colIdx === 0 ? "pl-3" : colIdx === columns.length - 1 ? "pr-3" : "";
                  return (
                    <TableCell key={col.key} className={cn("py-1 px-2 align-middle whitespace-nowrap", alignCls, edgeCls, col.className)}>
                      {col.render(row, idx)}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
