"use client";

import React from "react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { GoogleIcon } from "@/components/ui/google-icon";
import { cn } from "@/lib/utils";

export interface HeaderFilterOption {
  value: string;
  label: string;
  icon?: string;
}

export interface CategoryTableHeaderFilterProps {
  title: string;
  options: HeaderFilterOption[];
  selectedValue: string;
  onSelect: (val: string) => void;
  onSort?: () => void;
  isSorted?: boolean;
  sortDirection?: "asc" | "desc";
  className?: string;
}

export function CategoryTableHeaderFilter({
  title,
  options,
  selectedValue,
  onSelect,
  onSort,
  isSorted,
  sortDirection,
  className,
}: CategoryTableHeaderFilterProps) {
  const isFiltered = Boolean(selectedValue && selectedValue !== "ALL");
  const activeOption = options.find((o) => o.value === selectedValue);

  return (
    <div className={cn("inline-flex items-center gap-1 select-none", className)}>
      {onSort ? (
        <button
          type="button"
          onClick={onSort}
          className="flex items-center gap-1 text-xs font-bold text-foreground hover:text-primary transition-colors cursor-pointer"
          title={`Sort by ${title}`}
        >
          <span>{title}</span>
          {isSorted ? (
            <GoogleIcon
              name={sortDirection === "asc" ? "arrow_upward" : "arrow_downward"}
              className="text-xs text-primary"
            />
          ) : (
            <GoogleIcon name="swap_vert" className="text-xs text-muted-foreground/50 hover:text-foreground" />
          )}
        </button>
      ) : (
        <span className="text-xs font-bold text-foreground">{title}</span>
      )}

      {options.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "h-5 w-5 rounded-xs p-0 flex items-center justify-center transition-colors cursor-pointer",
                isFiltered
                  ? "bg-primary text-primary-foreground font-bold shadow-2xs"
                  : "text-muted-foreground/60 hover:text-foreground hover:bg-muted"
              )}
              title={`Filter by ${title}${isFiltered ? ` (${activeOption?.label})` : ""}`}
            >
              <GoogleIcon name="tune" className="text-[11px]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44 p-1 shadow-md">
            <div className="px-2 py-1 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
              Filter by {title}
            </div>
            <DropdownMenuSeparator className="my-1" />
            {options.map((opt) => {
              const isSelected = selectedValue === opt.value;
              return (
                <DropdownMenuItem
                  key={opt.value}
                  onClick={() => onSelect(opt.value)}
                  className={cn(
                    "flex items-center justify-between text-xs py-1.5 px-2 cursor-pointer rounded-xs",
                    isSelected && "bg-primary/10 text-primary font-semibold font-medium"
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    {opt.icon && <GoogleIcon name={opt.icon} className="text-xs" />}
                    <span>{opt.label}</span>
                  </div>
                  {isSelected && <GoogleIcon name="check" className="text-xs" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

