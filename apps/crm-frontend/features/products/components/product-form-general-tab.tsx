"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { FormikSelect } from "@/components/ui/formik-select";
import { FormikTextarea } from "@/components/ui/formik-textarea";
import { MultiSelectPopover } from "@/components/ui/multi-select-popover";
import { useProductFormHandlers } from "../handlers/use-product-form-handlers";
import type { CategoryItem, UnitOfMeasureItem, ProductFormValues, AuditReasonItem } from "../types";

export interface ProductFormGeneralTabProps {
  values: ProductFormValues;
  isEditing: boolean;
  categories: CategoryItem[];
  units: UnitOfMeasureItem[];
  auditReasons?: AuditReasonItem[];
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSetFieldValue: (field: string, value: unknown) => void;
  onGenerateSku: () => void;
  onOpenCreateUnit?: () => void;
}

export function ProductFormGeneralTab({
  values,
  isEditing,
  categories,
  units,
  auditReasons,
  onSetFieldValue,
  onGenerateSku,
  onOpenCreateUnit,
}: ProductFormGeneralTabProps) {
  const {
    syncPrimaryCategory,
    handleAutoCalculatePrice,
    handleGenerateBarcode,
    handleCategorySelectionChange,
  } = useProductFormHandlers({ categories, onSetFieldValue });

  const unitOptions = React.useMemo(
    () => units.map((u) => ({ value: u.id, label: `${u.name} (${u.symbol})` })),
    [units]
  );

  const allCategoryOptions = React.useMemo(
    () =>
      categories.flatMap((cat) => [
        { value: cat.id, label: cat.name, icon: cat.icon || "category" },
        ...(cat.subcategories?.map((s) => ({
          value: s.id,
          label: `${cat.name} → ${s.name}`,
          icon: s.icon || "subdirectory_arrow_right",
        })) || []),
      ]),
    [categories]
  );

  const suggestedReasons = React.useMemo(() => {
    if (!auditReasons?.length) return [];
    const filtered = auditReasons.filter((r) => r.category === "PRICE" || r.category === "GENERAL");
    return (filtered.length > 0 ? filtered : auditReasons).map((r) => r.name);
  }, [auditReasons]);

  const selectedCategory = categories.find((c) => c.id === values.categoryId);
  const selectedSub = selectedCategory?.subcategories?.find((s) => s.id === values.subcategoryId);
  const markupPercent = Number(selectedSub?.defaultMarkupPercent || selectedCategory?.defaultMarkupPercent || "20");

  return (
    <div className="space-y-3 mt-1">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
        <div className="sm:col-span-2">
          <FormikInput name="name" label="Product Name *" placeholder="e.g. Plywood Sheet 8x4, Wood Glue 500g" />
        </div>
        <FormikInput
          name="sku"
          label="SKU *"
          placeholder="e.g. HW-840"
          labelAction={
            <Button type="button" variant="link" onClick={onGenerateSku} className="text-[11px] leading-none">
              Generate
            </Button>
          }
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
        <FormikInput
          name="barcode"
          label="Barcode / Scan Code"
          placeholder="Scanned or generated barcode..."
          labelAction={
            <Button type="button" variant="link" onClick={handleGenerateBarcode} className="text-[11px] leading-none">
              Generate
            </Button>
          }
        />
        <FormikInput name="brand" label="Brand / Manufacturer" placeholder="e.g. Master, SamadBond" />
        <FormikSelect
          name="primaryUnitId"
          label="Stock Unit *"
          options={unitOptions}
          triggerClassName="h-9 text-xs"
          labelAction={
            onOpenCreateUnit ? (
              <Button type="button" variant="link" onClick={onOpenCreateUnit} className="text-[11px] leading-none">
                + New Unit
              </Button>
            ) : undefined
          }
        />
      </div>

      <MultiSelectPopover
        options={allCategoryOptions}
        selectedValues={values.categoryIds || []}
        onChange={(vals) => handleCategorySelectionChange(vals, values.primaryCategoryId || "")}
        primaryValue={values.primaryCategoryId || values.categoryId}
        onSetPrimary={syncPrimaryCategory}
        label="Category & Subcategory Assignment * (Click ★ to set Primary)"
        placeholder="Select one or more categories or subcategories..."
      />

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
        <FormikInput
          name="price"
          label="Retail Sale Price *"
          placeholder="e.g. 1500.00"
          labelAction={
            values.costPrice ? (
              <Button
                type="button"
                variant="link"
                onClick={() => handleAutoCalculatePrice(values.costPrice, markupPercent)}
                className="text-[11px] leading-none"
              >
                +{markupPercent}%
              </Button>
            ) : undefined
          }
        />
        <FormikInput name="costPrice" label="Cost Price" placeholder="e.g. 1200.00" />
        <FormikInput name="taxRate" type="number" label="Tax Rate (%)" placeholder="0" />
        <FormikInput name="minStockThreshold" type="number" label="Reorder Point *" />
      </div>

      <FormikInput name="supplierName" label="Supplier / Vendor (Optional)" placeholder="e.g. Al-Noor Traders" />

      <FormikTextarea
        name="description"
        label="Product Description / Notes (Optional)"
        placeholder="Detailed specifications, usage notes, or POS description..."
        rows={3}
      />

      {isEditing && (
        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md space-y-2">
          <FormikInput name="updateReason" label="Reason for Modification (Audit Trail) *" placeholder="e.g. Wholesale price revision" />
          <div className="flex flex-wrap gap-1.5">
            {suggestedReasons.slice(0, 4).map((r) => (
              <Button key={r} type="button" variant="outline" size="sm" onClick={() => onSetFieldValue("updateReason", r)}>
                {r}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
