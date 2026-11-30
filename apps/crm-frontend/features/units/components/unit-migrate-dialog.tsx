"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { apiClient } from "@/lib/api-client";
import { migrateAndDeleteUnitAction, type UnitRecord } from "../actions";

export interface UnitMigrateDialogProps {
  unit: UnitRecord | null;
  allUnits: UnitRecord[];
  onClose: () => void;
  onDone: () => Promise<void>;
}

export function UnitMigrateDialog({ unit, allUnits, onClose, onDone }: UnitMigrateDialogProps) {
  const [state, setState] = React.useState<{ targetId: string; deleteSource: boolean }>({
    targetId: "",
    deleteSource: true,
  });

  if (!unit) return null;

  const targetOptions = allUnits
    .filter((u) => u.id !== unit.id && u.isActive)
    .map((u) => ({ value: u.id, label: `${u.name} (${u.symbol})`, badge: u.code }));

  const handleConfirm = async () => {
    const res = await apiClient.execute(
      () =>
        migrateAndDeleteUnitAction({
          sourceUnitId: unit.id,
          targetUnitId: state.targetId || undefined,
          deleteSource: state.deleteSource,
        }),
      { loadingMessage: "Migrating unit...", successMessage: "Unit migrated and updated" }
    );
    if (res.success) {
      onClose();
      await onDone();
    }
  };

  return (
    <Dialog open={Boolean(unit)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Migrate &amp; {state.deleteSource ? "Delete" : "Deactivate"} Unit</DialogTitle>
          <DialogDescription>
            {unit.productCount > 0
              ? `${unit.productCount} product(s) currently use "${unit.name} (${unit.symbol})". Select a replacement unit to migrate them safely.`
              : `No products use "${unit.name}". You can safely delete or deactivate it.`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-1">
          {unit.productCount > 0 && (
            <CustomSelect
              label="Migrate Products To *"
              options={targetOptions}
              value={state.targetId}
              onChange={(val) => setState((p) => ({ ...p, targetId: val }))}
              placeholder="Select replacement unit..."
            />
          )}

          <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={state.deleteSource}
              onChange={(e) => setState((p) => ({ ...p, deleteSource: e.target.checked }))}
              className="h-4 w-4 rounded-sm accent-primary"
            />
            <span>Permanently delete &quot;{unit.name}&quot; after migration</span>
          </label>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={unit.productCount > 0 && !state.targetId}
            onClick={() => void handleConfirm()}
          >
            {unit.productCount > 0 ? "Migrate & Apply" : state.deleteSource ? "Delete Unit" : "Deactivate Unit"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
