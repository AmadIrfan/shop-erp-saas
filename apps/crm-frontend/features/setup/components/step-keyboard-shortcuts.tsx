"use client";

import * as React from "react";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SetupStepProps, KeyboardShortcutItem } from "../types";

export function StepKeyboardShortcuts({ values, setFieldValue }: SetupStepProps) {
  const [recordingIndex, setRecordingIndex] = React.useState<number | null>(null);
  const shortcuts = React.useMemo(() => values.keyboardShortcuts || [], [values.keyboardShortcuts]);

  // Key recording listener
  React.useEffect(() => {
    if (recordingIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent browser default actions (like Ctrl+S opening save dialog)
      e.preventDefault();
      e.stopPropagation();

      // Skip lone modifier keys
      if (["Control", "Alt", "Shift", "Meta"].includes(e.key)) return;

      const parts: string[] = [];
      if (e.ctrlKey) parts.push("Ctrl");
      if (e.altKey) parts.push("Alt");
      if (e.shiftKey) parts.push("Shift");

      let keyName = e.key;
      if (keyName === " ") keyName = "Space";
      else if (keyName.length === 1) keyName = keyName.toUpperCase();

      parts.push(keyName);
      const combo = parts.join("+");

      const updated = [...shortcuts];
      updated[recordingIndex] = {
        ...updated[recordingIndex],
        keyCombination: combo,
      };
      setFieldValue("keyboardShortcuts", updated);
      setRecordingIndex(null);
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
    };
  }, [recordingIndex, shortcuts, setFieldValue]);

  const toggleShortcut = (idx: number) => {
    const updated = [...shortcuts];
    updated[idx] = { ...updated[idx], isEnabled: !updated[idx].isEnabled };
    setFieldValue("keyboardShortcuts", updated);
  };

  const handleResetDefaults = () => {
    const defaults: KeyboardShortcutItem[] = [
      { actionCode: "SAVE_AND_PRINT", actionName: "Complete Sale & Print Thermal Receipt", keyCombination: "Ctrl+S", category: "BILLING", isEnabled: true },
      { actionCode: "SEARCH_PRODUCT", actionName: "Focus Product Search / Scanner", keyCombination: "Alt+S", category: "NAVIGATION", isEnabled: true },
      { actionCode: "CUSTOMER_KHATA", actionName: "Select Customer Udhaar / Khata", keyCombination: "Alt+K", category: "BILLING", isEnabled: true },
      { actionCode: "TENDER_CASH", actionName: "Quick Cash Payment Tender", keyCombination: "F1", category: "TENDERS", isEnabled: true },
      { actionCode: "TENDER_DIGITAL", actionName: "Card / Raast QR Payment Tender", keyCombination: "F2", category: "TENDERS", isEnabled: true },
      { actionCode: "CLEAR_CART", actionName: "Clear / Cancel Current Bill", keyCombination: "Escape", category: "BILLING", isEnabled: true },
    ];
    setFieldValue("keyboardShortcuts", defaults);
    setRecordingIndex(null);
  };

  return (
    <div className="space-y-5 animate-in fade-in-50 duration-300">
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
            <GoogleIcon name="keyboard" className="text-primary text-base" />
            <span>Cashier POS Keyboard Shortcuts</span>
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Customize quick key bindings or proceed with standard retail presets. Works in Electron & Browsers.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleResetDefaults}
          className="text-[11px] h-7 gap-1 border-border"
        >
          <GoogleIcon name="restart_alt" className="text-sm" />
          <span>Reset Defaults</span>
        </Button>
      </div>

      {/* Recording Alert Banner if active */}
      {recordingIndex !== null && (
        <div className="p-3 rounded-md border border-primary bg-primary/10 flex items-center justify-between animate-pulse text-xs">
          <div className="flex items-center gap-2 text-primary font-semibold">
            <GoogleIcon name="fiber_manual_record" className="text-sm" />
            <span>Recording key combo for: {shortcuts[recordingIndex].actionName}</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setRecordingIndex(null)}
            className="text-[11px] h-6 px-2 text-muted-foreground hover:text-foreground"
          >
            Cancel
          </Button>
        </div>
      )}

      {/* Shortcuts Grid List */}
      <div className="space-y-2">
        {shortcuts.map((sc, idx) => {
          const isRecordingThis = recordingIndex === idx;
          return (
            <div
              key={sc.actionCode}
              className={`p-3 rounded-md border transition-all flex items-center justify-between gap-3 ${
                !sc.isEnabled
                  ? "bg-muted/30 border-border/40 opacity-60"
                  : isRecordingThis
                  ? "bg-primary/15 border-primary ring-1 ring-primary"
                  : "bg-card border-border hover:bg-accent/30"
              }`}
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-xs text-foreground">{sc.actionName}</span>
                  <Badge variant="secondary" className="text-[9px] rounded-sm py-0">
                    {sc.category}
                  </Badge>
                </div>
                <p className="text-[10px] text-muted-foreground font-mono">
                  Action: {sc.actionCode}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant={isRecordingThis ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRecordingIndex(isRecordingThis ? null : idx)}
                  className={`h-7 px-3 text-xs font-mono font-bold transition-all shadow-xs ${
                    isRecordingThis
                      ? "bg-primary text-primary-foreground border-primary animate-bounce"
                      : "bg-background text-primary border-primary/40 hover:border-primary hover:text-primary"
                  }`}
                  title="Click to record new key combo"
                >
                  {isRecordingThis ? "Press Keys..." : sc.keyCombination}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleShortcut(idx)}
                  className={`h-7 px-2 text-[10px] ${
                    sc.isEnabled ? "text-emerald-500 hover:text-emerald-400" : "text-muted-foreground"
                  }`}
                >
                  {sc.isEnabled ? "Enabled" : "Disabled"}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 rounded-md bg-muted/40 border border-border text-[11px] text-muted-foreground flex items-center gap-2">
        <GoogleIcon name="info" className="text-primary text-base shrink-0" />
        <span>
          Browser Protection Active: <strong className="text-foreground">Ctrl + S</strong> triggers instant cashier checkout without opening browser &quot;Save Page As&quot; dialogs.
        </span>
      </div>
    </div>
  );
}
