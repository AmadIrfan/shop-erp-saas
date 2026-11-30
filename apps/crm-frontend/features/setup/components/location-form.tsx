"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface LocationAddFormProps {
  onAdd: (name: string, code: string, type: string) => void;
  onCancel: () => void;
  nextIndex: number;
  locationTypes: Record<string, { label: string; icon: string }>;
}

interface LocationFormState {
  name: string;
  code: string;
  type: string;
}

export function LocationAddForm({
  onAdd,
  onCancel,
  nextIndex,
  locationTypes,
}: LocationAddFormProps) {
  const [formState, setFormState] = React.useState<LocationFormState>({
    name: "",
    code: "",
    type: "BACK_STORAGE",
  });

  const handleSubmit = () => {
    if (!formState.name.trim()) return;
    const finalCode = formState.code.trim() || `LOC-0${nextIndex}`;
    onAdd(formState.name.trim(), finalCode, formState.type);
    setFormState({ name: "", code: "", type: "BACK_STORAGE" });
  };

  return (
    <div className="p-4 rounded-md border border-primary/30 bg-primary/5 space-y-3 animate-in fade-in-0 duration-200">
      <span className="text-xs font-bold text-foreground block">
        Add New Storage Room / Godown
      </span>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="sm:col-span-2 space-y-1">
          <Label className="text-[11px] font-medium text-foreground flex items-center gap-0.5">
            <span>Location Name</span>
            <span className="text-destructive font-bold text-xs">*</span>
          </Label>
          <Input
            value={formState.name}
            onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="e.g. Godown #2, Basement Rack B"
            className="h-8 text-xs bg-card"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] font-medium text-foreground">Code (Auto/Custom)</Label>
          <Input
            value={formState.code}
            onChange={(e) => setFormState((prev) => ({ ...prev, code: e.target.value }))}
            placeholder={`LOC-0${nextIndex}`}
            className="h-8 text-xs bg-card font-mono"
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-1 flex-wrap gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {Object.entries(locationTypes).map(([typeKey, meta]) => {
            const isSelected = formState.type === typeKey;
            return (
              <Button
                key={typeKey}
                type="button"
                variant={isSelected ? "default" : "outline"}
                size="sm"
                onClick={() => setFormState((prev) => ({ ...prev, type: typeKey }))}
                className="h-7 text-[10px] px-2 rounded-sm"
              >
                {meta.label.split("/")[0]}
              </Button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="text-xs h-7 px-2"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={handleSubmit}
            disabled={!formState.name.trim()}
            className="text-xs h-7 px-3 font-semibold"
          >
            Add Location
          </Button>
        </div>
      </div>
    </div>
  );
}
