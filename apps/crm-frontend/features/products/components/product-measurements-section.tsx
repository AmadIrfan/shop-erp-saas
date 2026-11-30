"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CustomSelect } from "@/components/ui/custom-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { ProductMeasurementItem, UnitOfMeasureItem } from "../types";

export interface ProductMeasurementsSectionProps {
  measurements: ProductMeasurementItem[];
  units: UnitOfMeasureItem[];
  onChange: (next: ProductMeasurementItem[]) => void;
  onOpenCreateUnit: (category: string, targetAttribute: string) => void;
}

const STANDARD_SLOTS: Array<{ attribute: string; category: string; placeholder: string }> = [
  { attribute: "Length", category: "LENGTH", placeholder: "e.g. 8 ft or 20 m" },
  { attribute: "Width", category: "LENGTH", placeholder: "e.g. 4 ft or 50 mm" },
  { attribute: "Thickness", category: "LENGTH", placeholder: "e.g. 4 in or 18 mm" },
  { attribute: "Weight", category: "WEIGHT", placeholder: "e.g. 0.5 kg or 5 kg" },
  { attribute: "Volume", category: "VOLUME", placeholder: "e.g. 500 ml or 4 L" },
  { attribute: "Pack Qty", category: "COUNT", placeholder: "e.g. 12 pcs or 1 set" },
];

function sortUnitsForCategory(preferredCat: string, units: UnitOfMeasureItem[]) {
  return [...units].sort((a, b) => {
    const aMatch = a.category === preferredCat ? 0 : 1;
    const bMatch = b.category === preferredCat ? 0 : 1;
    return aMatch - bMatch;
  });
}

export function ProductMeasurementsSection({
  measurements,
  units,
  onChange,
  onOpenCreateUnit,
}: ProductMeasurementsSectionProps) {
  const upsertSlot = (attribute: string, preferredCat: string, patch: Partial<ProductMeasurementItem>) => {
    const existing = measurements.find((m) => m.attribute.toLowerCase() === attribute.toLowerCase());
    if (existing) {
      onChange(
        measurements.map((m) =>
          m.attribute.toLowerCase() === attribute.toLowerCase() ? { ...m, ...patch } : m
        )
      );
      return;
    }

    const defaultUnit = units.find((u) => u.category === preferredCat) || units[0];
    const nextRow: ProductMeasurementItem = {
      id: `slot-${attribute.toLowerCase().replace(/\s+/g, "-")}`,
      attribute,
      value: "",
      unitCode: defaultUnit?.code || "PCS",
      unitSymbol: defaultUnit?.symbol || "pcs",
      ...patch,
    };
    onChange([...measurements, nextRow]);
  };

  return (
    <div className="space-y-3 border border-border rounded-md p-3 bg-card">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <GoogleIcon name="straighten" className="text-primary text-sm" />
          <span className="text-xs font-semibold text-foreground">
            Product Dimensions &amp; Specifications (All Optional)
          </span>
        </div>
        <span className="text-[11px] text-muted-foreground">
          Fill only what applies (e.g. Sheets: Length &amp; Width, Glue: Weight/Volume, Tape: Length)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {STANDARD_SLOTS.map((slot) => {
          const current = measurements.find(
            (m) => m.attribute.toLowerCase() === slot.attribute.toLowerCase()
          );
          const sortedUnits = sortUnitsForCategory(slot.category, units);
          const defaultUnit = sortedUnits[0];
          const activeUnitCode = current?.unitCode || defaultUnit?.code || "";
          const unitOptions = sortedUnits.map((u) => ({
            value: u.code,
            label: `${u.name} (${u.symbol})`,
          }));

          return (
            <div key={slot.attribute} className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">
                {slot.attribute} <span className="text-[10px]">(Optional)</span>
              </Label>
              <div className="flex items-center gap-1.5">
                <Input
                  type="number"
                  step="any"
                  value={current?.value || ""}
                  placeholder={slot.placeholder}
                  className="h-8 text-xs flex-1"
                  onChange={(e) => upsertSlot(slot.attribute, slot.category, { value: e.target.value })}
                />
                <div className="w-36 shrink-0">
                  <CustomSelect
                    value={activeUnitCode}
                    options={unitOptions}
                    onChange={(code) => {
                      const found = units.find((u) => u.code === code);
                      upsertSlot(slot.attribute, slot.category, {
                        unitCode: code,
                        unitSymbol: found?.symbol || code.toLowerCase(),
                      });
                    }}
                    triggerClassName="h-8 text-xs"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  title={`Create new ${slot.category.toLowerCase()} unit`}
                  onClick={() => onOpenCreateUnit(slot.category, slot.attribute)}
                >
                  <GoogleIcon name="add" className="text-sm" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
