"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { KeyboardShortcutItem } from "../types";

export interface PosHotkeysPanelProps {
  shortcuts?: KeyboardShortcutItem[];
  onChange: (shortcuts: KeyboardShortcutItem[]) => void;
}

const DEFAULT_HOTKEYS: KeyboardShortcutItem[] = [
  { actionCode: "SAVE_AND_PRINT", actionName: "Complete Sale & Print Thermal Receipt", keyCombination: "Ctrl+S", category: "BILLING", isEnabled: true },
  { actionCode: "SEARCH_PRODUCT", actionName: "Quick Barcode & Item Search", keyCombination: "F1", category: "BILLING", isEnabled: true },
  { actionCode: "CHANGE_QUANTITY", actionName: "Modify Item Quantity", keyCombination: "F2", category: "BILLING", isEnabled: true },
  { actionCode: "APPLY_DISCOUNT", actionName: "Apply Bill / Line Discount", keyCombination: "F4", category: "BILLING", isEnabled: true },
  { actionCode: "CANCEL_SALE", actionName: "Clear Current Cart / Void Sale", keyCombination: "Esc", category: "NAVIGATION", isEnabled: true },
];

export function PosHotkeysPanel({ shortcuts, onChange }: PosHotkeysPanelProps) {
  const currentShortcuts = shortcuts && shortcuts.length > 0 ? shortcuts : DEFAULT_HOTKEYS;

  const toggleShortcut = (actionCode: string) => {
    const updated = currentShortcuts.map((sc) =>
      sc.actionCode === actionCode ? { ...sc, isEnabled: !sc.isEnabled } : sc
    );
    onChange(updated);
  };

  return (
    <div className="space-y-3 border-t border-border/60 pt-4">
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <div className="flex items-center gap-2">
          <GoogleIcon name="keyboard" className="text-primary text-base" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Cashier Fast Billing Hotkeys (Shortcuts) *
          </h3>
        </div>
        <Badge variant="secondary" className="text-[10px] font-mono rounded-sm">
          {currentShortcuts.filter((s) => s.isEnabled).length} Enabled
        </Badge>
      </div>

      <p className="text-[11px] text-muted-foreground leading-relaxed">
        High-speed keyboard shortcuts for hardware counter cashiers to ring up sales without touching the mouse.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {currentShortcuts.map((sc) => (
          <Button
            key={sc.actionCode}
            type="button"
            variant={sc.isEnabled ? "secondary" : "outline"}
            onClick={() => toggleShortcut(sc.actionCode)}
            className={`h-auto p-2.5 rounded-md border text-left flex items-center justify-between gap-2.5 transition-all select-none ${
              sc.isEnabled
                ? "bg-primary/5 border-primary/40 text-foreground"
                : "bg-card border-border hover:bg-accent/40 opacity-60"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <kbd className="px-1.5 py-0.5 rounded-sm bg-muted border border-border font-mono text-[10px] font-bold text-foreground shrink-0 shadow-2xs">
                {sc.keyCombination}
              </kbd>
              <span className="text-xs font-medium text-foreground truncate">{sc.actionName}</span>
            </div>

            <div className={`shrink-0 ${sc.isEnabled ? "text-primary" : "text-muted-foreground/40"}`}>
              <GoogleIcon name={sc.isEnabled ? "check_circle" : "radio_button_unchecked"} className="text-base" />
            </div>
          </Button>
        ))}
      </div>
    </div>
  );
}

