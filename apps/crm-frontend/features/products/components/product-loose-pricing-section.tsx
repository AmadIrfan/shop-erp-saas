"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { FormikSelect } from "@/components/ui/formik-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { ProductFormValues, UnitOfMeasureItem } from "../types";

export interface ProductLoosePricingSectionProps {
  values: ProductFormValues;
  units: UnitOfMeasureItem[];
  onSetFieldValue: (field: string, value: unknown) => void;
  onOpenCreateUnit: () => void;
}

export function ProductLoosePricingSection({
  values,
  units,
  onSetFieldValue,
  onOpenCreateUnit,
}: ProductLoosePricingSectionProps) {
  const primaryUnit = units.find((u) => u.id === values.primaryUnitId);
  const secondaryUnit = units.find((u) => u.id === values.secondaryUnitId);
  const unitOptions = React.useMemo(
    () => units.map((u) => ({ value: u.id, label: `${u.name} (${u.symbol})` })),
    [units]
  );

  const primarySym = primaryUnit?.symbol || "pack";
  const looseSym = secondaryUnit?.symbol || "unit";
  const packPriceNum = Number(values.price) || 0;
  const factorNum = Number(values.packConversionFactor) || 0;
  const loosePriceNum = Number(values.loosePrice) || (factorNum > 0 ? packPriceNum / factorNum : 0);

  return (
    <div className="border border-border rounded-md p-3 bg-muted/20 space-y-3">
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={Boolean(values.allowLooseSale)}
          onChange={(e) => {
            const checked = e.target.checked;
            onSetFieldValue("allowLooseSale", checked);
            if (checked && !values.secondaryUnitId && units.length > 0) {
              const defaultLoose =
                units.find((u) => u.code === "MTR" || u.code === "KG" || u.code === "PCS") || units[0];
              if (defaultLoose) onSetFieldValue("secondaryUnitId", defaultLoose.id);
            }
          }}
          className="rounded-sm border-border"
        />
        <div>
          <p className="text-xs font-semibold text-foreground">
            Allow Loose / Cut / Sub-Unit Selling
          </p>
          <p className="text-[11px] text-muted-foreground">
            Enable for rolls or bulk packs sold partially (e.g. 20m Tape sold by 1m/2m, or 50kg Nail bag sold by 1kg). Leave off for sheets or packs sold whole.
          </p>
        </div>
      </label>

      {values.allowLooseSale && (
        <div className="space-y-2.5 pt-2 border-t border-border/60">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-start">
            <FormikInput
              name="packConversionFactor"
              type="number"
              step="any"
              label={`1 ${primarySym} contains *`}
              placeholder="e.g. 20"
              onChange={(e) => {
                const raw = e.target.value;
                onSetFieldValue("packConversionFactor", raw);
                const num = Number(raw);
                if (num > 0 && packPriceNum > 0) {
                  onSetFieldValue("loosePrice", (packPriceNum / num).toFixed(2));
                }
              }}
            />

            <FormikSelect
              name="secondaryUnitId"
              label="Loose Selling Unit *"
              options={unitOptions}
              triggerClassName="h-9 text-xs"
              labelAction={
                <Button type="button" variant="link" onClick={onOpenCreateUnit}>
                  + New Unit
                </Button>
              }
            />

            <FormikInput
              name="loosePrice"
              type="number"
              step="any"
              label={`Price per 1 ${looseSym} *`}
              placeholder="e.g. 50.00"
              labelAction={
                factorNum > 0 && packPriceNum > 0 ? (
                  <Button
                    type="button"
                    variant="link"
                    onClick={() => onSetFieldValue("loosePrice", (packPriceNum / factorNum).toFixed(2))}
                  >
                    Auto ({(packPriceNum / factorNum).toFixed(2)})
                  </Button>
                ) : undefined
              }
            />
          </div>

          {factorNum > 0 && loosePriceNum > 0 && (
            <div className="flex items-center gap-1.5 text-[11px] text-primary bg-primary/5 border border-primary/20 rounded-md px-2.5 py-1.5 font-medium">
              <GoogleIcon name="calculate" className="text-sm" />
              <span>
                1 {primarySym} ({factorNum} {looseSym}) = {packPriceNum.toFixed(2)} → 1 {looseSym} ={" "}
                {loosePriceNum.toFixed(2)} • 2 {looseSym} = {(loosePriceNum * 2).toFixed(2)}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
