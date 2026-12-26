"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Button } from "./button";
import { Badge } from "./badge";
import { DynamicIcon } from "./app-icon";
import { GoogleIcon } from "./google-icon";
import { cn } from "../lib/utils";

export interface MultiSelectOption {
  value: string;
  label: string;
  icon?: string;
  colorBadge?: string;
}

export interface MultiSelectPopoverProps {
  options: MultiSelectOption[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  primaryValue?: string;
  onSetPrimary?: (value: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

interface MultiSelectState {
  isOpen: boolean;
  searchQuery: string;
}

export function MultiSelectPopover({
  options,
  selectedValues,
  onChange,
  primaryValue,
  onSetPrimary,
  label,
  placeholder = "Select options...",
  disabled = false,
  className,
}: MultiSelectPopoverProps) {
  const [state, setState] = React.useState<MultiSelectState>({
    isOpen: false,
    searchQuery: "",
  });

  const selectedOptions = React.useMemo(() => {
    const map = new Map(options.map((o) => [o.value, o]));
    return selectedValues.map((v) => map.get(v)).filter(Boolean) as MultiSelectOption[];
  }, [options, selectedValues]);

  const filteredOptions = React.useMemo(() => {
    const q = state.searchQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q));
  }, [options, state.searchQuery]);

  const handleToggle = (val: string) => {
    if (selectedValues.includes(val)) {
      const next = selectedValues.filter((v) => v !== val);
      onChange(next);
      if (primaryValue === val && next.length > 0 && onSetPrimary) {
        onSetPrimary(next[0]);
      }
    } else {
      const next = [...selectedValues, val];
      onChange(next);
      if (next.length === 1 && onSetPrimary) {
        onSetPrimary(val);
      }
    }
  };

  const handleRemove = (e: React.MouseEvent, val: string) => {
    e.stopPropagation();
    handleToggle(val);
  };

  return (
    <div className={cn("space-y-1", className)}>
      {label && <label className="text-xs font-medium text-foreground">{label}</label>}

      <DropdownMenuPrimitive.Root
        open={state.isOpen}
        onOpenChange={(isOpen) => setState((p) => ({ ...p, isOpen }))}
      >
        <DropdownMenuPrimitive.Trigger asChild disabled={disabled}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full justify-between min-h-8 h-auto p-1 text-xs font-normal border-border bg-card hover:bg-muted/40 rounded-md"
          >
            <div className="flex items-center gap-1 flex-wrap flex-1 text-left">
              {selectedOptions.length === 0 ? (
                <span className="text-muted-foreground px-1">{placeholder}</span>
              ) : (
                selectedOptions.map((opt) => {
                  const isPrimary = primaryValue === opt.value;
                  return (
                    <Badge
                      key={opt.value}
                      variant="outline"
                      className="text-[10px] py-0 px-1.5 gap-1 bg-muted/60 text-foreground border-border/80"
                    >
                      {opt.icon && <DynamicIcon name={opt.icon} className="text-[10px]" />}
                      <span>{opt.label}</span>
                      {isPrimary && (
                        <span className="text-[9px] font-bold text-amber-500" title="Primary">★</span>
                      )}
                      <span
                        onClick={(e) => handleRemove(e, opt.value)}
                        className="cursor-pointer text-muted-foreground hover:text-foreground ml-0.5"
                      >
                        ✕
                      </span>
                    </Badge>
                  );
                })
              )}
            </div>
            <GoogleIcon name="chevron_down" className="text-xs text-muted-foreground ml-1 shrink-0" />
          </Button>
        </DropdownMenuPrimitive.Trigger>

        <DropdownMenuPrimitive.Portal>
          <DropdownMenuPrimitive.Content
            align="start"
            sideOffset={4}
            className="z-50 w-72 rounded-md border border-border bg-popover text-popover-foreground shadow-md p-2 space-y-1.5 focus:outline-none"
          >
            {/* Search filter */}
            <div className="relative">
              <GoogleIcon name="search" className="absolute left-2 top-2 text-xs text-muted-foreground pointer-events-none" />
              <input
                type="text"
                value={state.searchQuery}
                onChange={(e) => setState((p) => ({ ...p, searchQuery: e.target.value }))}
                placeholder="Search..."
                className="w-full h-7 pl-6 pr-2 text-xs bg-background border border-border rounded-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Options list */}
            <div className="max-h-48 overflow-y-auto space-y-0.5 p-0.5">
              {filteredOptions.map((opt) => {
                const isSelected = selectedValues.includes(opt.value);
                const isPrimary = primaryValue === opt.value;

                return (
                  <div
                    key={opt.value}
                    onClick={() => handleToggle(opt.value)}
                    className={cn(
                      "flex items-center justify-between p-1.5 rounded-sm text-xs cursor-pointer hover:bg-accent transition-colors",
                      isSelected && "bg-primary/10 text-primary font-medium"
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <div className={cn(
                        "w-3.5 h-3.5 rounded-xs border flex items-center justify-center shrink-0",
                        isSelected ? "bg-primary border-primary text-primary-foreground" : "border-border"
                      )}>
                        {isSelected && <GoogleIcon name="check" className="text-[10px]" />}
                      </div>
                      {opt.icon && <DynamicIcon name={opt.icon} className="text-xs text-muted-foreground" />}
                      <span className="truncate">{opt.label}</span>
                    </div>

                    {isSelected && onSetPrimary && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSetPrimary(opt.value);
                        }}
                        title={isPrimary ? "Primary Category" : "Make Primary"}
                        className={cn(
                          "px-1 py-0.2 rounded-xs text-[9px] font-semibold border cursor-pointer",
                          isPrimary
                            ? "bg-amber-500/10 text-amber-500 border-amber-500/30"
                            : "bg-muted text-muted-foreground border-border hover:bg-amber-500/10"
                        )}
                      >
                        {isPrimary ? "★ Primary" : "Set Primary"}
                      </button>
                    )}
                  </div>
                );
              })}
              {filteredOptions.length === 0 && (
                <div className="py-4 text-center text-xs text-muted-foreground">No matches found</div>
              )}
            </div>
          </DropdownMenuPrimitive.Content>
        </DropdownMenuPrimitive.Portal>
      </DropdownMenuPrimitive.Root>
    </div>
  );
}

