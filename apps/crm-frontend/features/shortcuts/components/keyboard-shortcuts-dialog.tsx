"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { useShortcutsContext } from "../context/shortcuts-context";
import type { KeyboardShortcutItem } from "../types";

export function KeyboardShortcutsDialog() {
  const {
    shortcuts,
    isDialogOpen,
    closeShortcutsDialog,
    updateShortcut,
    resetShortcuts,
    isLoading,
  } = useShortcutsContext();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [recordedCombo, setRecordedCombo] = useState<string>("");

  const handleStartEdit = (sc: KeyboardShortcutItem) => {
    setEditingId(sc.id);
    setRecordedCombo(sc.keyCombination);
  };

  const handleKeyDownRecord = (e: React.KeyboardEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (["Control", "Alt", "Shift", "Meta"].includes(e.key)) return;

    const parts: string[] = [];
    if (e.ctrlKey || e.metaKey) parts.push("Ctrl");
    if (e.altKey) parts.push("Alt");
    if (e.shiftKey) parts.push("Shift");

    const keyCap = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    parts.push(keyCap);
    setRecordedCombo(parts.join("+"));
  };

  const handleSaveEdit = async (id: string) => {
    if (recordedCombo.trim()) {
      await updateShortcut(id, { keyCombination: recordedCombo.trim() });
    }
    setEditingId(null);
  };

  const handleToggleEnabled = async (sc: KeyboardShortcutItem) => {
    await updateShortcut(sc.id, { isEnabled: !sc.isEnabled });
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={(open) => !open && closeShortcutsDialog()}>
      <DialogContent className="max-w-xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm font-semibold">
            <GoogleIcon name="keyboard" className="text-primary text-base" />
            <span>Keyboard Shortcuts & Hotkeys</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Configure system hotkeys. Changes are persisted directly in PostgreSQL.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto min-h-0 divide-y divide-border/50 border border-border rounded-md bg-card/40 my-2">
          {shortcuts.map((sc) => {
            const isEditing = editingId === sc.id;

            return (
              <div
                key={sc.id}
                className="flex items-center justify-between px-3 py-2 text-xs hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">{sc.actionName}</span>
                  <Badge variant="outline" className="text-[10px] py-0 px-1 font-mono">
                    {sc.category}
                  </Badge>
                </div>

                <div className="flex items-center gap-2">
                  {isEditing ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        readOnly
                        value={recordedCombo}
                        onKeyDown={handleKeyDownRecord}
                        autoFocus
                        placeholder="Press keys..."
                        className="h-6 w-28 px-1.5 text-center text-xs font-mono font-bold bg-background border border-primary rounded-xs outline-none"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleSaveEdit(sc.id)}
                        className="h-6 px-2 text-[11px]"
                      >
                        Save
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingId(null)}
                        className="h-6 px-1.5 text-[11px]"
                      >
                        ✕
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleStartEdit(sc)}
                      title="Click to customize hotkey"
                    >
                      <kbd className="font-mono font-semibold">{sc.keyCombination}</kbd>
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleEnabled(sc)}
                    className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                    title={sc.isEnabled ? "Disable shortcut" : "Enable shortcut"}
                  >
                    <GoogleIcon
                      name={sc.isEnabled ? "check_circle" : "do_not_disturb_on"}
                      className={`text-xs ${sc.isEnabled ? "text-primary" : "text-muted-foreground/50"}`}
                    />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <DialogFooter className="flex items-center justify-between border-t border-border pt-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={resetShortcuts}
            disabled={isLoading}
            className="text-xs"
          >
            Reset All to Defaults
          </Button>

          <Button type="button" size="sm" onClick={closeShortcutsDialog}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

