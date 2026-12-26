"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { Input } from "./input";
import { Label } from "./label";
import { DynamicIcon } from "./app-icon";
import { GoogleIcon } from "./google-icon";
import { cn } from "../lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  icon?: string;
  badge?: string;
  disabled?: boolean;
}

export interface CustomSelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  label?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  id?: string;
}

const EMPTY_VALUE_SENTINEL = "__EMPTY_VALUE__";

export function CustomSelect({
  options,
  value,
  onChange,
  placeholder = "Select an option...",
  searchPlaceholder = "Search options...",
  searchable = true,
  label,
  error,
  disabled = false,
  className,
  triggerClassName,
  id,
}: CustomSelectProps) {
  const [state, setState] = React.useState<{ search: string }>({ search: "" });

  const internalValue = value === "" ? EMPTY_VALUE_SENTINEL : value;
  const handleValueChange = (val: string) => {
    setState({ search: "" });
    onChange(val === EMPTY_VALUE_SENTINEL ? "" : val);
  };

  const showSearch = searchable && options.length > 4;
  const filteredOptions = React.useMemo(() => {
    const q = state.search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.badge && opt.badge.toLowerCase().includes(q)) ||
        opt.value === value
    );
  }, [options, state.search, value]);

  return (
    <div className={cn("space-y-1.5 w-full", className)}>
      {label && (
        <Label htmlFor={id} className="text-xs font-semibold text-foreground/90">
          {label}
        </Label>
      )}

      <Select
        value={internalValue}
        onValueChange={handleValueChange}
        onOpenChange={(open) => {
          if (!open) setState({ search: "" });
        }}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          className={cn(
            "h-10 w-full rounded-md border-border bg-card/70 text-xs font-medium text-foreground transition-all hover:bg-accent/50 focus:ring-2 focus:ring-primary/40",
            error && "border-destructive focus:ring-destructive/40",
            triggerClassName
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>

        <SelectContent className="border-border bg-popover/95 backdrop-blur-xl shadow-xl max-h-72">
          {showSearch && (
            <div
              className="p-1.5 border-b border-border sticky top-0 bg-popover z-10"
              onKeyDown={(e) => e.stopPropagation()}
            >
              <div className="relative">
                <GoogleIcon
                  name="search"
                  className="text-xs text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <Input
                  value={state.search}
                  onChange={(e) => setState({ search: e.target.value })}
                  placeholder={searchPlaceholder}
                  className="h-7 pl-7 text-xs"
                  autoFocus
                />
              </div>
            </div>
          )}

          {filteredOptions.length === 0 ? (
            <div className="py-4 text-center text-xs text-muted-foreground">
              No matching options
            </div>
          ) : (
            filteredOptions.map((opt) => {
              const itemVal = opt.value === "" ? EMPTY_VALUE_SENTINEL : opt.value;
              return (
                <SelectItem
                  key={itemVal}
                  value={itemVal}
                  disabled={opt.disabled}
                  className="text-xs font-medium text-foreground py-2 focus:bg-accent focus:text-accent-foreground cursor-pointer"
                >
                  <div className="flex items-center justify-between w-full gap-2">
                    <div className="flex items-center gap-2 truncate">
                      {opt.icon && (
                        <DynamicIcon name={opt.icon} className="text-sm text-primary shrink-0" />
                      )}
                      <span className="truncate">{opt.label}</span>
                    </div>
                    {opt.badge && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-muted text-muted-foreground shrink-0">
                        {opt.badge}
                      </span>
                    )}
                  </div>
                </SelectItem>
              );
            })
          )}
        </SelectContent>
      </Select>

      {error && <p className="text-[11px] text-destructive font-medium">{error}</p>}
    </div>
  );
}
