"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Button } from "./button";
import { GoogleIcon } from "./google-icon";
import { ENTERPRISE_COLOR_PALETTE, DEFAULT_CATEGORY_COLOR } from "./color-palette";
import { cn } from "../lib/utils";

export interface ColorPickerPopoverProps {
  value?: string;
  onChange: (hex: string) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

interface ColorPickerState {
  isOpen: boolean;
  hexInput: string;
}

export function ColorPickerPopover({
  value = DEFAULT_CATEGORY_COLOR,
  onChange,
  label = "Badge Color",
  disabled = false,
  className,
}: ColorPickerPopoverProps) {
  const [state, setState] = React.useState<ColorPickerState>({
    isOpen: false,
    hexInput: value,
  });

  const safeHex = /^#[0-9A-Fa-f]{6}$/.test(value) ? value : DEFAULT_CATEGORY_COLOR;

  const handleOpenChange = (isOpen: boolean) => {
    setState((prev) => ({ ...prev, isOpen, hexInput: value }));
  };

  const handleSelect = (hex: string) => {
    const formatted = hex.startsWith("#") ? hex : `#${hex}`;
    onChange(formatted);
    setState((prev) => ({ ...prev, hexInput: formatted }));
  };

  const handleCustomHexBlur = () => {
    let clean = state.hexInput.trim();
    if (!clean.startsWith("#")) clean = `#${clean}`;
    if (/^#[0-9A-Fa-f]{6}$/.test(clean)) {
      handleSelect(clean);
    } else {
      setState((prev) => ({ ...prev, hexInput: safeHex }));
    }
  };

  return (
    <div className={cn("space-y-1", className)}>
      {label && <label className="text-xs font-medium text-foreground">{label}</label>}

      <DropdownMenuPrimitive.Root open={state.isOpen} onOpenChange={handleOpenChange}>
        <DropdownMenuPrimitive.Trigger asChild disabled={disabled}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full justify-between h-8 px-2 text-xs font-normal border-border bg-card hover:bg-muted/50 rounded-md"
          >
            <div className="flex items-center gap-2 truncate">
              <span
                className="w-4 h-4 rounded-sm border border-border/80 shrink-0 shadow-2xs"
                style={{ backgroundColor: safeHex }}
              />
              <span className="font-mono text-xs">{safeHex.toUpperCase()}</span>
            </div>
            <GoogleIcon name="chevron_down" className="text-xs text-muted-foreground ml-1 shrink-0" />
          </Button>
        </DropdownMenuPrimitive.Trigger>

        <DropdownMenuPrimitive.Portal>
          <DropdownMenuPrimitive.Content
            align="start"
            sideOffset={4}
            className="z-50 w-64 rounded-md border border-border bg-popover text-popover-foreground shadow-md p-2.5 space-y-2.5 focus:outline-none"
          >
            {/* Header with Palette Title */}
            <div className="flex items-center justify-between border-b border-border/60 pb-1.5">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                Enterprise Palette
              </span>
              <span className="text-[10px] font-mono text-muted-foreground">32 Colors</span>
            </div>

            {/* 32 Color Swatches Grid */}
            <div className="grid grid-cols-8 gap-1.5">
              {ENTERPRISE_COLOR_PALETTE.map((color) => {
                const isSelected = color.hex.toLowerCase() === safeHex.toLowerCase();
                return (
                  <button
                    key={color.hex}
                    type="button"
                    title={`${color.name} (${color.hex})`}
                    onClick={() => handleSelect(color.hex)}
                    className={cn(
                      "w-6 h-6 rounded-sm border border-border/60 cursor-pointer transition-all hover:scale-110 hover:shadow-xs flex items-center justify-center",
                      isSelected && "ring-2 ring-primary ring-offset-1 border-transparent shadow-xs"
                    )}
                    style={{ backgroundColor: color.hex }}
                  >
                    {isSelected && (
                      <GoogleIcon name="check" className="text-white text-[10px] drop-shadow-xs" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom Color Selector Section */}
            <div className="pt-1 border-t border-border/60 space-y-1.5">
              <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                Custom Color & Hex
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={safeHex}
                  onChange={(e) => handleSelect(e.target.value)}
                  className="w-7 h-7 p-0.5 rounded-sm border border-border cursor-pointer bg-transparent shrink-0"
                  title="Open Color Wheel"
                />
                <input
                  type="text"
                  maxLength={7}
                  value={state.hexInput}
                  onChange={(e) => setState((prev) => ({ ...prev, hexInput: e.target.value }))}
                  onBlur={handleCustomHexBlur}
                  onKeyDown={(e) => e.key === "Enter" && handleCustomHexBlur()}
                  placeholder="#4F46E5"
                  className="flex-1 h-7 px-2 text-xs font-mono uppercase bg-background border border-border rounded-sm focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            {/* Live Badge Preview */}
            <div
              className="px-2 py-1 rounded-sm border text-[11px] font-medium flex items-center justify-between"
              style={{
                backgroundColor: `${safeHex}15`,
                borderColor: `${safeHex}35`,
                color: safeHex,
              }}
            >
              <span className="truncate">Sample Category Badge</span>
              <GoogleIcon name="check_circle" className="text-xs shrink-0" />
            </div>
          </DropdownMenuPrimitive.Content>
        </DropdownMenuPrimitive.Portal>
      </DropdownMenuPrimitive.Root>
    </div>
  );
}

