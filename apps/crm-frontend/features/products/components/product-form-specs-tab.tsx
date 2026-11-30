"use client";

import React from "react";
import { FormikInput } from "@/components/ui/formik-field";
import { FormikSelect } from "@/components/ui/formik-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Badge } from "@/components/ui/badge";
import { ProductMeasurementsSection } from "./product-measurements-section";
import type {
  CategoryItem,
  ProductMeasurementItem,
  UnitOfMeasureItem,
} from "../types";

export interface ProductFormSpecsTabProps {
  measurements: ProductMeasurementItem[];
  units: UnitOfMeasureItem[];
  onMeasurementsChange: (next: ProductMeasurementItem[]) => void;
  onOpenCreateUnit: (category: string, targetRowId?: string) => void;
  category?: CategoryItem;
  subcategory?: CategoryItem;
}

export function ProductFormSpecsTab({
  measurements,
  units,
  onMeasurementsChange,
  onOpenCreateUnit,
  category,
  subcategory,
}: ProductFormSpecsTabProps) {
  const dynamicSpecs = subcategory?.attributeSchema?.length
    ? subcategory.attributeSchema
    : category?.attributeSchema || [];

  return (
    <div className="space-y-3.5 py-1">
      {dynamicSpecs.length > 0 && (
        <div className="border border-primary/20 bg-primary/5 rounded-md p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
              <GoogleIcon name="auto_awesome" className="text-primary text-sm" />
              <span>{subcategory?.name || category?.name} Dynamic Specifications</span>
            </div>
            <Badge variant="outline" className="text-[10px] font-mono">
              Inherited Facets
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {dynamicSpecs.map((spec) => {
              if (spec.type === "select" && spec.options?.length) {
                const opts = spec.options.map((opt) => ({ value: opt, label: opt }));
                return (
                  <FormikSelect
                    key={spec.name}
                    name="densityOrGrade"
                    label={`${spec.name}${spec.isRequired ? " *" : ""}`}
                    options={opts}
                    triggerClassName="h-9 text-xs"
                  />
                );
              }
              return (
                <FormikInput
                  key={spec.name}
                  name="colorOrFinish"
                  label={`${spec.name}${spec.isRequired ? " *" : ""}`}
                  placeholder={`Enter ${spec.name.toLowerCase()}...`}
                />
              );
            })}
          </div>
        </div>
      )}

      <ProductMeasurementsSection
        measurements={measurements}
        units={units}
        onChange={onMeasurementsChange}
        onOpenCreateUnit={onOpenCreateUnit}
      />

      <FormikInput
        name="dimensionLabel"
        label="Measurement Summary Label (Optional)"
        placeholder="Auto-generated if left blank (e.g. 8x4 ft, 500 g, 50 mm)"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormikInput
          name="densityOrGrade"
          label="Grade / Material Spec"
          placeholder="e.g. Heavy Duty, Grade A, Waterproof"
        />
        <FormikInput
          name="colorOrFinish"
          label="Color / Finish / Coating"
          placeholder="e.g. Matt Black, Brass, Clear"
        />
      </div>
    </div>
  );
}
