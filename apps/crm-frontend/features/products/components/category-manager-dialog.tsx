"use client";

import React from "react";
import { Formik, Form } from "formik";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { FormikTextarea } from "@/components/ui/formik-textarea";
import { FormikSelect } from "@/components/ui/formik-select";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { SelectOption } from "@/components/ui/custom-select";
import { categoryValidationSchema } from "../validation/schema";
import { INITIAL_CATEGORY_FORM_VALUES } from "../constants";
import type { CategoryItem, CategoryFormValues } from "../types";

export interface CategoryManagerDialogProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryItem[];
  onSaveCategory: (values: CategoryFormValues) => Promise<boolean>;
}

export function CategoryManagerDialog({
  isOpen,
  onClose,
  categories,
  onSaveCategory,
}: CategoryManagerDialogProps) {
  const parentCategories = categories.filter((c) => !c.parentId);

  const parentOptions = React.useMemo<SelectOption[]>(
    () => [
      { value: "", label: "None (Top-Level Parent Category)", icon: "category" },
      ...parentCategories.map((p) => ({
        value: p.id,
        label: p.name,
        icon: p.icon || "category",
      })),
    ],
    [parentCategories]
  );

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GoogleIcon name="folder" className="text-primary text-xl" />
            Category & Subcategory Hierarchy
          </DialogTitle>
          <DialogDescription>
            Organize products into parent categories (e.g. Hardware, Foam) and subcategories.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-1 space-y-4 py-2">
          <Formik<CategoryFormValues>
            initialValues={INITIAL_CATEGORY_FORM_VALUES}
            validationSchema={categoryValidationSchema}
            onSubmit={async (values, { resetForm, setSubmitting }) => {
              const ok = await onSaveCategory(values);
              if (ok) {
                resetForm();
              }
              setSubmitting(false);
            }}
          >
            {({ handleChange, isSubmitting }) => (
              <Form className="p-3.5 bg-muted/30 border border-border rounded-md space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                  <GoogleIcon name="add_circle" className="text-base" />
                  Add New Category or Subcategory
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <FormikInput
                    name="name"
                    label="Category Name *"
                    placeholder="e.g. PPRC Pipes & Fittings"
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      handleChange(e);
                      const generated = e.target.value
                        .toLowerCase()
                        .trim()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, "");
                      handleChange({ target: { name: "slug", value: generated } });
                    }}
                  />
                  <FormikInput
                    name="slug"
                    label="URL / Slug *"
                    placeholder="e.g. pprc-pipes-fittings"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <FormikSelect
                    name="parentId"
                    label="Parent Category (Optional)"
                    options={parentOptions}
                    triggerClassName="h-9 text-xs"
                  />
                  <FormikInput
                    name="icon"
                    label="Material Icon *"
                    placeholder="e.g. plumbing, bolt, build"
                  />
                </div>

                <FormikTextarea
                  name="description"
                  label="Description"
                  rows={2}
                  placeholder="Short description of items in this category"
                />

                <div className="flex justify-end pt-1">
                  <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5">
                    <GoogleIcon name="save" className="text-base" />
                    {isSubmitting ? "Saving..." : "Save Category"}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>

          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Active Store Categories ({categories.length})
            </h4>
            <div className="max-h-48 overflow-y-auto space-y-1.5 p-1">
              {parentCategories.map((p) => (
                <div key={p.id} className="p-2 bg-card border border-border rounded-md text-xs">
                  <div className="flex items-center justify-between font-medium">
                    <div className="flex items-center gap-2">
                      <DynamicIcon name={p.icon || "category"} className="text-primary text-base" />
                      <span>{p.name}</span>
                      <span className="text-muted-foreground text-[10px]">({p.slug})</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {p.subcategories?.length || 0} subcategories
                    </span>
                  </div>

                  {p.subcategories && p.subcategories.length > 0 && (
                    <div className="mt-1.5 pl-6 space-y-1 border-l-2 border-border/80 ml-2">
                      {p.subcategories.map((sub) => (
                        <div
                          key={sub.id}
                          className="flex items-center justify-between text-[11px] text-muted-foreground hover:text-foreground"
                        >
                          <div className="flex items-center gap-1.5">
                            <GoogleIcon name="subdirectory_arrow_right" className="text-xs" />
                            <span>{sub.name}</span>
                          </div>
                          <span className="text-[9px] font-mono">{sub.slug}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
