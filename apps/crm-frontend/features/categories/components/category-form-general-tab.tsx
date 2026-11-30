"use client";

import React from "react";
import { useFormikContext } from "formik";
import { FormikInput } from "@/components/ui/formik-field";
import { FormikTextarea } from "@/components/ui/formik-textarea";
import { ColorPickerPopover } from "@/components/ui/color-picker-popover";
import { IconPickerPopover } from "@/components/ui/icon-picker-popover";
import { MultiSelectPopover } from "@/components/ui/multi-select-popover";
import type { SelectOption } from "@/components/ui/custom-select";
import type { CategoryFormValues } from "../types";

export interface CategoryFormGeneralTabProps {
  parentOptions: SelectOption[];
  iconOptions?: SelectOption[];
  isEditing: boolean;
}

export function CategoryFormGeneralTab({
  parentOptions,
  isEditing,
}: CategoryFormGeneralTabProps) {
  const { handleChange, setFieldValue, values } = useFormikContext<CategoryFormValues>();

  const currentParentIds = values.parentIds || (values.parentId ? [values.parentId] : []);

  return (
    <div className="space-y-3 py-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormikInput
          name="name"
          label="Category Name *"
          placeholder="e.g. Sanitary & Plumbing"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            handleChange(e);
            if (!isEditing) {
              const slugVal = e.target.value
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-+|-+$/g, "");
              setFieldValue("slug", slugVal);
            }
          }}
        />

        <FormikInput
          name="slug"
          label="Slug / Code *"
          placeholder="e.g. sanitary-plumbing"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
        <MultiSelectPopover
          options={parentOptions.filter((o) => o.value !== "")}
          selectedValues={currentParentIds}
          onChange={(vals) => {
            setFieldValue("parentIds", vals);
            setFieldValue("parentId", vals[0] || "");
          }}
          primaryValue={values.parentId || currentParentIds[0] || ""}
          onSetPrimary={(val) => setFieldValue("parentId", val)}
          label="Parent Department(s)"
          placeholder="None (Top-Level Department)"
        />

        <IconPickerPopover
          value={values.icon}
          onChange={(iconName) => setFieldValue("icon", iconName)}
          label="Display Icon"
        />

        <ColorPickerPopover
          value={values.colorBadge}
          onChange={(hex) => setFieldValue("colorBadge", hex)}
          label="Theme Color Badge"
        />
      </div>

      <FormikTextarea
        name="description"
        label="Description & Notes"
        rows={3}
        placeholder="Optional department notes, specifications, or POS classification..."
      />
    </div>
  );
}
