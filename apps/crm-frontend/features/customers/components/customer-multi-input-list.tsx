"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LabeledField } from "@/components/ui/labeled-field";
import { GoogleIcon } from "@/components/ui/google-icon";

export interface CustomerMultiInputListProps {
  label: string;
  placeholder: string;
  items: string[];
  onChange: (next: string[]) => void;
}

export function CustomerMultiInputList({ label, placeholder, items, onChange }: CustomerMultiInputListProps) {
  return (
    <LabeledField
      label={label}
      optional
      labelAction={
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange([...items, ""])} className="h-5 px-2 text-[11px]">
          <GoogleIcon name="add" className="text-xs" /><span>Add</span>
        </Button>
      }
    >
      {items.length === 0 ? (
        <p className="text-[11px] text-muted-foreground italic">No additional entries added.</p>
      ) : (
        <div className="space-y-1.5">
          {items.map((val, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <Input
                value={val}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = e.target.value;
                  onChange(next);
                }}
                placeholder={placeholder}
                className="h-8 text-xs font-mono"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                className="h-8 w-8 p-0 text-destructive shrink-0"
              >
                <GoogleIcon name="close" className="text-sm" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </LabeledField>
  );
}
