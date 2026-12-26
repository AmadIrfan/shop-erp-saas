"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Button } from "./button";
import { DynamicIcon } from "./app-icon";
import { GoogleIcon } from "./google-icon";
import {
  ICON_CATALOG,
  ICON_CATEGORIES,
  DEFAULT_CATEGORY_ICON,
  type IconCatalogItem,
} from "./icon-catalog";
import { cn } from "../lib/utils";

export interface IconPickerPopoverProps {
  value?: string;
  onChange: (iconName: string) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

interface IconPickerState {
  isOpen: boolean;
  searchQuery: string;
  selectedCategory: string;
}

export function IconPickerPopover({
  value = DEFAULT_CATEGORY_ICON,
  onChange,
  label = "Category Icon",
  disabled = false,
  className,
}: IconPickerPopoverProps) {
  const [state, setState] = React.useState<IconPickerState>({
    isOpen: false,
    searchQuery: "",
    selectedCategory: "ALL",
  });

  const activeIcon = value || DEFAULT_CATEGORY_ICON;

  const filteredIcons = React.useMemo<IconCatalogItem[]>(() => {
    const q = state.searchQuery.trim().toLowerCase();
    return ICON_CATALOG.filter((item) => {
      const matchCat =
        state.selectedCategory === "ALL" || item.category === state.selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [state.searchQuery, state.selectedCategory]);

  const handleSelect = (name: string) => {
    onChange(name);
    setState((prev) => ({ ...prev, isOpen: false }));
  };

  const currentItem = ICON_CATALOG.find((ic) => ic.name === activeIcon);

  return (
    <div className={cn("space-y-1", className)}>
      {label && <label className="text-xs font-medium text-foreground">{label}</label>}

      <DropdownMenuPrimitive.Root
        open={state.isOpen}
        onOpenChange={(isOpen) => setState((prev) => ({ ...prev, isOpen }))}
      >
        <DropdownMenuPrimitive.Trigger asChild disabled={disabled}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full justify-between h-8 px-2 text-xs font-normal border-border bg-card hover:bg-muted/50 rounded-md"
          >
            <div className="flex items-center gap-2 truncate">
              <DynamicIcon name={activeIcon} className="text-sm text-primary shrink-0" />
              <span className="truncate">{currentItem ? currentItem.label : activeIcon}</span>
            </div>
            <GoogleIcon name="chevron_down" className="text-xs text-muted-foreground ml-1 shrink-0" />
          </Button>
        </DropdownMenuPrimitive.Trigger>

        <DropdownMenuPrimitive.Portal>
          <DropdownMenuPrimitive.Content
            align="start"
            sideOffset={4}
            className="z-50 w-72 rounded-md border border-border bg-popover text-popover-foreground shadow-md p-2 space-y-2 focus:outline-none"
          >
            {/* Search Input */}
            <div className="relative">
              <GoogleIcon
                name="search"
                className="absolute left-2 top-2 text-xs text-muted-foreground pointer-events-none"
              />
              <input
                type="text"
                value={state.searchQuery}
                onChange={(e) => setState((prev) => ({ ...prev, searchQuery: e.target.value }))}
                placeholder="Search tools, hardware, store..."
                className="w-full h-7 pl-6 pr-2 text-xs bg-background border border-border rounded-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-0.5">
              {ICON_CATEGORIES.map((cat) => {
                const isSelected = state.selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, selectedCategory: cat.id }))}
                    className={cn(
                      "px-2 py-0.5 text-[10px] rounded-xs font-medium shrink-0 border transition-colors cursor-pointer",
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted/50 text-muted-foreground border-border/60 hover:bg-muted"
                    )}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Icon Grid */}
            <div className="grid grid-cols-6 gap-1 max-h-44 overflow-y-auto p-1 border border-border/40 rounded-sm bg-muted/20">
              {filteredIcons.map((item) => {
                const isSelected = item.name === activeIcon;
                return (
                  <button
                    key={item.name}
                    type="button"
                    title={`${item.label} (${item.name})`}
                    onClick={() => handleSelect(item.name)}
                    className={cn(
                      "h-8 w-8 rounded-sm flex items-center justify-center transition-colors cursor-pointer hover:bg-accent text-foreground",
                      isSelected && "bg-primary/15 text-primary border border-primary/40 shadow-2xs"
                    )}
                  >
                    <DynamicIcon name={item.name} className="text-base" />
                  </button>
                );
              })}
              {filteredIcons.length === 0 && (
                <div className="col-span-6 py-6 text-center text-xs text-muted-foreground">
                  No matching icons found
                </div>
              )}
            </div>

            {/* Footer with Selected Preview */}
            <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-border/50">
              <div className="flex items-center gap-1">
                <DynamicIcon name={activeIcon} className="text-xs text-primary" />
                <span className="font-mono">{activeIcon}</span>
              </div>
              <span>{filteredIcons.length} available</span>
            </div>
          </DropdownMenuPrimitive.Content>
        </DropdownMenuPrimitive.Portal>
      </DropdownMenuPrimitive.Root>
    </div>
  );
}

