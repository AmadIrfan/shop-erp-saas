"use client";

import React, { useMemo } from "react";
import { Formik, Form } from "formik";
import { FullScreenDialog } from "@/components/ui/full-screen-dialog";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import type { SelectOption } from "@/components/ui/custom-select";
import { categoryValidationSchema } from "../validation/schema";
import { INITIAL_CATEGORY_FORM } from "../constants";
import { CategoryFormGeneralTab } from "./category-form-general-tab";
import { CategoryFormCommercialTab } from "./category-form-commercial-tab";
import { CategoryFormSpecsTab } from "./category-form-specs-tab";
import { CategoryFormSmartTab } from "./category-form-smart-tab";
import type { CategoryItem, CategoryFormValues } from "../types";

export interface CategoryFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  editingCategory: CategoryItem | null;
  categories: CategoryItem[];
  onSave: (values: CategoryFormValues) => Promise<boolean>;
  onImportSubcategories?: (parentId: string, items: unknown[]) => Promise<boolean>;
}

export function CategoryFormDialog({
  isOpen,
  onClose,
  editingCategory,
  categories,
  onSave,
  onImportSubcategories,
}: CategoryFormDialogProps) {
  const initialValues = useMemo<CategoryFormValues>(() => {
    if (editingCategory) {
      return {
        id: editingCategory.id || undefined,
        name: editingCategory.name || "",
        slug: editingCategory.slug || "",
        icon: editingCategory.icon || "category",
        description: editingCategory.description || "",
        parentId: editingCategory.parentId || "",
        parentIds: editingCategory.parentIds || (editingCategory.parentId ? [editingCategory.parentId] : []),
        colorBadge: editingCategory.colorBadge || "#4f46e5",
        searchKeywords: editingCategory.searchKeywords || [],
        defaultTaxRate: editingCategory.defaultTaxRate || "0",
        defaultMarkupPercent: editingCategory.defaultMarkupPercent || "20",
        hsCode: editingCategory.hsCode || "",
        attributeSchema: editingCategory.attributeSchema || [],
      };
    }
    return INITIAL_CATEGORY_FORM;
  }, [editingCategory]);

  const parentOptions = useMemo<SelectOption[]>(
    () => [
      { value: "", label: "None (Top-Level Department)", icon: "folder" },
      ...categories
        .filter((c) => c.id !== editingCategory?.id)
        .map((cat) => ({
          value: cat.id,
          label: cat.name,
          icon: cat.icon || "category",
        })),
    ],
    [categories, editingCategory]
  );

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={categoryValidationSchema}
      enableReinitialize
      onSubmit={async (values, { setSubmitting }) => {
        const success = await onSave(values);
        setSubmitting(false);
        if (success) onClose();
      }}
    >
      {({ isSubmitting, submitForm }) => (
        <FullScreenDialog
          isOpen={isOpen}
          onClose={onClose}
          icon={editingCategory?.icon || "category"}
          title={editingCategory?.id ? `Edit: ${editingCategory.name}` : "Create Catalog Category / Vertical"}
          description="Amazon-grade category hierarchy, search synonyms, profit margins, and dynamic specs."
          footer={
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={submitForm}
                disabled={isSubmitting}
              >
                <GoogleIcon name="save" className="text-sm" />
                <span>{editingCategory?.id ? "Update Category" : "Save Category"}</span>
              </Button>
            </>
          }
        >
          <div className="max-w-4xl mx-auto py-2">
            <Form
              className="space-y-3"
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                  e.preventDefault();
                  submitForm();
                }
              }}
            >
              <Tabs defaultValue="general" className="w-full">
                <TabsList className="grid grid-cols-4 w-full h-8 text-xs">
                  <TabsTrigger value="general" className="text-xs">
                    General & Hierarchy
                  </TabsTrigger>
                  <TabsTrigger value="commercial" className="text-xs">
                    Synonyms & Margins
                  </TabsTrigger>
                  <TabsTrigger value="specs" className="text-xs">
                    Dynamic Specs
                  </TabsTrigger>
                  <TabsTrigger value="smart" className="text-xs">
                    Smart Templates
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="general">
                  <CategoryFormGeneralTab
                    parentOptions={parentOptions}
                    isEditing={Boolean(editingCategory?.id)}
                  />
                </TabsContent>

                <TabsContent value="commercial">
                  <CategoryFormCommercialTab />
                </TabsContent>

                <TabsContent value="specs">
                  <CategoryFormSpecsTab />
                </TabsContent>

                <TabsContent value="smart">
                  <CategoryFormSmartTab
                    categoryId={editingCategory?.id}
                    onImportSubcategories={
                      onImportSubcategories && editingCategory?.id
                        ? (items) => onImportSubcategories(editingCategory.id, items)
                        : undefined
                    }
                  />
                </TabsContent>
              </Tabs>
            </Form>
          </div>
        </FullScreenDialog>
      )}
    </Formik>
  );
}
