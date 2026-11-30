"use client";

import React, { useMemo } from "react";
import { Formik, Form } from "formik";
import { useRouter } from "next/navigation";
import { FullScreenDialog } from "@/components/ui/full-screen-dialog";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { useOptionalShortcutsContext } from "@/features/shortcuts/context/shortcuts-context";
import { ROUTES } from "@/lib/routes";
import { ProductFormGeneralTab } from "./product-form-general-tab";
import { ProductLoosePricingSection } from "./product-loose-pricing-section";
import { ProductImagesSection } from "./product-images-section";
import { ProductFormSpecsTab } from "./product-form-specs-tab";
import { ProductFormStockTab } from "./product-form-stock-tab";
import { ProductFormPreviewSidebar } from "./product-form-preview-sidebar";
import { ProductFormHotkeyListener } from "./product-form-hotkey-listener";
import { CreateUnitDialog } from "./create-unit-dialog";
import { productValidationSchema } from "../validation/schema";
import { buildProductFormInitialValues } from "../lib/product-form-helpers";
import type { ProductItem, CategoryItem, UnitOfMeasureItem, ProductFormValues, AuditReasonItem } from "../types";

interface ProductFormDialogState {
  extraUnits: UnitOfMeasureItem[];
  unitDialogOpen: boolean;
  unitDefaultCategory: string;
  targetField?: "primaryUnitId" | "secondaryUnitId";
  targetMeasurementAttr?: string;
  keepOpenAfterSave: boolean;
  specsExpanded: boolean;
}

export interface ProductFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  editingProduct: ProductItem | null;
  categories: CategoryItem[];
  units: UnitOfMeasureItem[];
  locations: Array<{ id: string; name: string; code: string }>;
  auditReasons?: AuditReasonItem[];
  onSave: (values: ProductFormValues) => Promise<boolean>;
}

export function ProductFormDialog({ isOpen, onClose, editingProduct, categories, units, locations, auditReasons, onSave }: ProductFormDialogProps) {
  const router = useRouter();
  const shortcutsCtx = useOptionalShortcutsContext();
  const saveHotkey = shortcutsCtx?.getShortcutKey("SAVE_FORM") || "Ctrl+Enter";
  const [state, setState] = React.useState<ProductFormDialogState>({
    extraUnits: [], unitDialogOpen: false, unitDefaultCategory: "COUNT", keepOpenAfterSave: false, specsExpanded: false,
  });

  const availableUnits = useMemo(() => {
    const map = new Map(units.map((u) => [u.id, u]));
    state.extraUnits.forEach((u) => map.set(u.id, u));
    return Array.from(map.values());
  }, [units, state.extraUnits]);

  const initialValues = useMemo<ProductFormValues>(
    () => buildProductFormInitialValues(editingProduct, availableUnits, categories, locations),
    [editingProduct, availableUnits, categories, locations]
  );

  return (
    <Formik<ProductFormValues>
      initialValues={initialValues}
      enableReinitialize
      validationSchema={productValidationSchema}
      onSubmit={async (values, { setSubmitting, resetForm }) => {
        const ok = await onSave(values);
        setSubmitting(false);
        if (!ok) return;
        if (state.keepOpenAfterSave && !editingProduct) { setState((p) => ({ ...p, keepOpenAfterSave: false })); resetForm(); }
        else { onClose(); }
      }}
    >
      {({ values, handleChange, setFieldValue, isSubmitting, submitForm }) => {
        const selectedUnit = availableUnits.find((u) => u.id === values.primaryUnitId);
        const selectedCategory = categories.find((c) => c.id === values.categoryId);
        const selectedSubcategory = selectedCategory?.subcategories?.find((s) => s.id === values.subcategoryId);

        return (
          <>
            <ProductFormHotkeyListener
              isOpen={isOpen}
              saveKey={saveHotkey}
              onTriggerSave={(keepOpen) => {
                setState((p) => ({ ...p, keepOpenAfterSave: keepOpen && !editingProduct }));
                void submitForm();
              }}
            />
            <FullScreenDialog
              isOpen={isOpen} onClose={onClose} icon={editingProduct ? "edit_note" : "add_box"}
              title={editingProduct ? `Edit Product: ${editingProduct.name}` : "Add New Inventory Product"}
              description={editingProduct ? "All field changes are recorded in the audit trail." : "70/30 ERP workspace with live margin health, multi-store stock, live QR/barcode, and optional media."}
              footer={
                <>
                  <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                  {!editingProduct && (
                    <Button type="button" variant="outline" size="sm" disabled={isSubmitting} onClick={() => { setState((p) => ({ ...p, keepOpenAfterSave: true })); void submitForm(); }}>
                      <GoogleIcon name="add" className="text-sm" />
                      <span>Save &amp; Add Another</span>
                    </Button>
                  )}
                  <Button type="button" size="sm" disabled={isSubmitting} onClick={() => { setState((p) => ({ ...p, keepOpenAfterSave: false })); void submitForm(); }}>
                    <GoogleIcon name="save" className="text-sm" />
                    <span>{isSubmitting ? "Saving..." : editingProduct ? `Save Changes (${saveHotkey})` : `Save Product (${saveHotkey})`}</span>
                  </Button>
                </>
              }
            >
              <Form className="w-full py-1">
                <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-8 space-y-4">
                    <section className="border border-border rounded-md p-4 bg-card space-y-3">
                      <div className="flex items-center gap-2 pb-2 border-b border-border/60">
                        <GoogleIcon name="inventory_2" className="text-primary text-base" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">1. Identity, Pricing &amp; Units</h3>
                      </div>
                      <ProductFormGeneralTab
                        values={values} isEditing={Boolean(editingProduct)} categories={categories}
                        units={availableUnits} auditReasons={auditReasons}
                        onChange={handleChange} onSetFieldValue={setFieldValue}
                        onGenerateSku={() => setFieldValue("sku", `SKU-${Math.floor(1000 + Math.random() * 9000)}`)}
                        onOpenCreateUnit={() => setState((prev) => ({ ...prev, unitDialogOpen: true, unitDefaultCategory: "COUNT", targetField: "primaryUnitId", targetMeasurementAttr: undefined }))}
                      />
                      <ProductLoosePricingSection
                        values={values} units={availableUnits} onSetFieldValue={setFieldValue}
                        onOpenCreateUnit={() => setState((prev) => ({ ...prev, unitDialogOpen: true, unitDefaultCategory: "LENGTH", targetField: "secondaryUnitId", targetMeasurementAttr: undefined }))}
                      />
                    </section>
                    <section className="border border-border rounded-md p-4 bg-card space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-border/60">
                        <div className="flex items-center gap-2">
                          <GoogleIcon name="storefront" className="text-primary text-base" />
                          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">2. Multi-Store Opening Stock</h3>
                        </div>
                        <Button type="button" variant="link" onClick={() => { onClose(); router.push(ROUTES.STORES); }}>
                          Configure Stores
                        </Button>
                      </div>
                      <ProductFormStockTab
                        allLocations={locations} locationStocks={values.locationStocks}
                        totalAvailableStock={values.totalAvailableStock} unitSymbol={selectedUnit?.symbol || "pcs"}
                        onLocationStocksChange={(next) => setFieldValue("locationStocks", next)}
                        onTotalAvailableStockChange={(nextTotal) => setFieldValue("totalAvailableStock", nextTotal)}
                      />
                    </section>

                    <section className="border border-border rounded-md p-4 bg-card space-y-3">
                      <div className="flex items-center gap-2 pb-2 border-b border-border/60">
                        <GoogleIcon name="photo" className="text-primary text-base" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">3. Product Images (Optional)</h3>
                      </div>
                      <ProductImagesSection images={values.images || []} onChange={(next) => setFieldValue("images", next)} />
                    </section>

                    <section className="border border-border rounded-md p-4 bg-card space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <GoogleIcon name="straighten" className="text-primary text-base" />
                          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">4. Dimensions, Weight &amp; Attributes (Optional)</h3>
                        </div>
                        <Button type="button" variant="ghost" size="sm" onClick={() => setState((prev) => ({ ...prev, specsExpanded: !prev.specsExpanded }))}>
                          <span>{state.specsExpanded ? "Hide" : "Expand"}</span>
                          <GoogleIcon name={state.specsExpanded ? "chevron_up" : "chevron_down"} className="text-base" />
                        </Button>
                      </div>
                      {state.specsExpanded && (
                        <div className="pt-2 border-t border-border/60">
                          <ProductFormSpecsTab measurements={values.measurements} units={availableUnits} onMeasurementsChange={(next) => setFieldValue("measurements", next)} onOpenCreateUnit={(cat, attr) => setState((prev) => ({ ...prev, unitDialogOpen: true, unitDefaultCategory: cat, targetField: undefined, targetMeasurementAttr: attr }))} category={selectedCategory} subcategory={selectedSubcategory} />
                        </div>
                      )}
                    </section>
                  </div>

                  <div className="lg:col-span-4">
                    <ProductFormPreviewSidebar values={values} categories={categories} units={availableUnits} />
                  </div>
                </div>
              </Form>
            </FullScreenDialog>
            <CreateUnitDialog
              isOpen={state.unitDialogOpen} defaultCategory={state.unitDefaultCategory} units={availableUnits}
              onClose={() => setState((prev) => ({ ...prev, unitDialogOpen: false, targetField: undefined, targetMeasurementAttr: undefined }))}
              onUnitCreated={(newUnit) => {
                setState((prev) => ({ ...prev, extraUnits: [...prev.extraUnits, newUnit] }));
                if (!state.targetMeasurementAttr) { setFieldValue(state.targetField || "primaryUnitId", newUnit.id); return; }
                const attr = state.targetMeasurementAttr;
                const exists = values.measurements.some((m) => m.attribute.toLowerCase() === attr.toLowerCase());
                setFieldValue("measurements", exists ? values.measurements.map((m) => (m.attribute.toLowerCase() === attr.toLowerCase() ? { ...m, unitCode: newUnit.code, unitSymbol: newUnit.symbol } : m)) : [...values.measurements, { id: `slot-${attr.toLowerCase()}`, attribute: attr, value: "", unitCode: newUnit.code, unitSymbol: newUnit.symbol }]);
              }}
            />
          </>
        );
      }}
    </Formik>
  );
}
