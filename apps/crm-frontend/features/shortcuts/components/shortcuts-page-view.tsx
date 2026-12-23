"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AppSearchBar } from "@/components/ui/app-search-bar";
import { CustomSelect } from "@/components/ui/custom-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { ROUTES } from "@/lib/routes";
import { useShortcutsContext } from "../context/shortcuts-context";
import type { KeyboardShortcutItem } from "../types";

interface ShortcutsPageState {
  search: string;
  category: string;
  editingId: string | null;
  recordedCombo: string;
}

export function ShortcutsPageView({ embedded = false }: { embedded?: boolean }) {
  const { shortcuts, updateShortcut, resetShortcuts, isLoading } = useShortcutsContext();
  const [state, setState] = React.useState<ShortcutsPageState>({
    search: "",
    category: "ALL",
    editingId: null,
    recordedCombo: "",
  });

  const filtered = React.useMemo(() => {
    const q = state.search.trim().toLowerCase();
    return shortcuts.filter((sc) => {
      if (state.category !== "ALL" && sc.category !== state.category) return false;
      if (!q) return true;
      return (
        sc.actionName.toLowerCase().includes(q) ||
        sc.actionCode.toLowerCase().includes(q) ||
        sc.keyCombination.toLowerCase().includes(q)
      );
    });
  }, [shortcuts, state.search, state.category]);

  const conflictSet = React.useMemo(() => {
    const counts = new Map<string, number>();
    shortcuts.filter((s) => s.isEnabled).forEach((s) => {
      const k = s.keyCombination.toLowerCase();
      counts.set(k, (counts.get(k) || 0) + 1);
    });
    return new Set(Array.from(counts.entries()).filter(([, c]) => c > 1).map(([k]) => k));
  }, [shortcuts]);

  const handleRecordKeyDown = (e: React.KeyboardEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (["Control", "Alt", "Shift", "Meta"].includes(e.key)) return;
    const parts: string[] = [];
    if (e.ctrlKey || e.metaKey) parts.push("Ctrl");
    if (e.altKey) parts.push("Alt");
    if (e.shiftKey) parts.push("Shift");
    parts.push(e.key.length === 1 ? e.key.toUpperCase() : e.key);
    setState((prev) => ({ ...prev, recordedCombo: parts.join("+") }));
  };

  const handleSave = async (sc: KeyboardShortcutItem) => {
    if (state.recordedCombo.trim()) {
      await updateShortcut(sc.id, { keyCombination: state.recordedCombo.trim() });
    }
    setState((prev) => ({ ...prev, editingId: null, recordedCombo: "" }));
  };

  return (
    <div className="w-full space-y-3">
      {!embedded && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-card border border-border rounded-md px-4 py-3">
          <div className="flex items-center gap-3">
            <PageBackButton href={ROUTES.DASHBOARD} label="Dashboard" />
            <div>
              <h1 className="text-base font-bold text-foreground flex items-center gap-2">
                <GoogleIcon name="keyboard" className="text-primary text-lg" />
                Keyboard Shortcuts &amp; Key Customization
              </h1>
              <p className="text-xs text-muted-foreground">
                All hotkeys are stored in PostgreSQL. Click any shortcut to record a custom key combination.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 bg-card border border-border rounded-md p-2.5">
        <div className="w-full sm:w-72">
          <AppSearchBar
            value={state.search}
            onChange={(val) => setState((prev) => ({ ...prev, search: val }))}
            placeholder="Search shortcut, action, or key..."
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-48">
            <CustomSelect
              value={state.category}
              searchable={false}
              options={[
                { value: "ALL", label: `All (${shortcuts.length})` },
                { value: "NAVIGATION", label: "Navigation" },
                { value: "BILLING", label: "Billing" },
                { value: "TENDERS", label: "Tenders" },
                { value: "GENERAL", label: "General" },
                { value: "FORMS", label: "Forms" },
              ]}
              onChange={(val) => setState((prev) => ({ ...prev, category: val }))}
            />
          </div>
          <Button type="button" variant="outline" size="sm" disabled={isLoading} onClick={() => void resetShortcuts()}>
            <GoogleIcon name="restart_alt" className="text-sm" />
            <span>Reset Defaults</span>
          </Button>
        </div>
      </div>

      <Card className="divide-y divide-border bg-card border-border rounded-md overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-muted-foreground">
            No keyboard shortcuts found in PostgreSQL for this filter.
          </div>
        ) : (
          filtered.map((sc) => {
            const isEditing = state.editingId === sc.id;
            const hasConflict = sc.isEnabled && conflictSet.has(sc.keyCombination.toLowerCase());
            return (
              <div key={sc.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 hover:bg-muted/20">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-foreground">{sc.actionName}</span>
                    <Badge variant="outline" className="text-[10px] font-mono">{sc.category}</Badge>
                    {hasConflict && <Badge variant="destructive" className="text-[10px]">Conflict</Badge>}
                  </div>
                  <p className="text-[11px] font-mono text-muted-foreground">{sc.actionCode}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isEditing ? (
                    <>
                      <input
                        autoFocus
                        readOnly
                        value={state.recordedCombo}
                        onKeyDown={handleRecordKeyDown}
                        placeholder="Press keys..."
                        className="h-8 w-36 px-2.5 text-xs font-mono font-bold text-center rounded-md border border-primary bg-background text-foreground outline-none"
                      />
                      <Button type="button" size="sm" disabled={isLoading} onClick={() => void handleSave(sc)}>
                        Save
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setState((p) => ({ ...p, editingId: null }))}>
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setState((p) => ({ ...p, editingId: sc.id, recordedCombo: sc.keyCombination }))}
                      >
                        <kbd className="font-mono font-bold">{sc.keyCombination}</kbd>
                        <GoogleIcon name="edit" className="text-xs text-muted-foreground" />
                      </Button>
                      <Button
                        type="button"
                        variant={sc.isEnabled ? "secondary" : "outline"}
                        size="sm"
                        disabled={isLoading}
                        onClick={() => void updateShortcut(sc.id, { isEnabled: !sc.isEnabled })}
                      >
                        {sc.isEnabled ? "Enabled" : "Disabled"}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </Card>
    </div>
  );
}
