"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Button } from "./button";
import { GoogleIcon } from "./google-icon";
import { Badge } from "./badge";
import { cn } from "../lib/utils";

export interface FilterPopoverProps {
  activeCount?: number;
  onReset?: () => void;
  triggerLabel?: string;
  children: React.ReactNode;
  align?: "start" | "end" | "center";
  className?: string;
}

export function FilterPopover({
  activeCount = 0,
  onReset,
  triggerLabel = "Filters",
  children,
  align = "start",
  className,
}: FilterPopoverProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <DropdownMenuPrimitive.Root open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuPrimitive.Trigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            "h-8 px-2.5 text-xs font-medium gap-1.5 rounded-sm shrink-0 transition-colors border-border bg-card",
            activeCount > 0 && "border-primary/60 text-primary bg-primary/5",
            className
          )}
        >
          <GoogleIcon name="tune" className="text-xs" />
          <span>{triggerLabel}</span>
          {activeCount > 0 && (
            <Badge
              variant="default"
              className="h-4 px-1 text-[10px] font-mono rounded-xs ml-0.5"
            >
              {activeCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuPrimitive.Trigger>

      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align={align}
          sideOffset={6}
          className="z-50 w-[360px] max-w-[calc(100vw-2rem)] max-h-[75vh] overflow-y-auto rounded-md border border-border bg-popover text-popover-foreground shadow-lg p-3 focus:outline-none animate-in fade-in-80 zoom-in-95 data-[side=bottom]:slide-in-from-top-2"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-border">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <GoogleIcon name="tune" className="text-xs text-primary" />
              <span>Filters</span>
              {activeCount > 0 && (
                <span className="text-[10px] font-normal text-muted-foreground">
                  ({activeCount} active)
                </span>
              )}
            </div>

            {onReset && activeCount > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onReset}
                className="h-6 px-2 text-[11px] text-primary"
              >
                Reset All
              </Button>
            )}
          </div>

          {/* Form / Selects Body */}
          <div className="space-y-3">{children}</div>
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
}

