"use client";

import React, { useMemo } from "react";
import { Formik, Form } from "formik";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { CustomSelect } from "@/components/ui/custom-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import { INITIAL_RESTOCK_FORM } from "../constants";
import { restockValidationSchema } from "../validation/schema";
import type { LowStockProductItem, RestockFormValues, StockLocationSummary } from "../types";
import type { AuditReasonItem } from "@/features/products/types";

export interface LowStockRestockDialogProps {
  product: LowStockProductItem | null;
  locations: StockLocationSummary[];
  auditReasons: AuditReasonItem[];
  onClose: () => void;
  onSubmit: (product: LowStockProductItem, values: RestockFormValues) => Promise<void>;
}

export function LowStockRestockDialog({
  product,
  locations,
  auditReasons,
  onClose,
  onSubmit,
}: LowStockRestockDialogProps) {
  const defaultLocId = useMemo(
    () => locations.find((l) => l.isDefault)?.id || locations[0]?.id || "",
    [locations]
  );

  const reasonOptions = useMemo(() => {
    const filtered = auditReasons.filter((r) => r.category === "STOCK" || r.category === "GENERAL");
    return (filtered.length > 0 ? filtered : auditReasons).map((r) => ({
      value: r.name,
      label: r.name,
    }));
  }, [auditReasons]);

  const locationOptions = useMemo(
    () =>
      locations.map((l) => {
        const curQty = product?.locationStocks.find((ls) => ls.locationId === l.id)?.quantity ?? 0;
        return {
          value: l.id,
          label: `${l.name} (${l.type}) — Current: ${curQty}`,
        };
      }),
    [locations, product]
  );

  if (!product) return null;

  const initialValues: RestockFormValues = {
    ...INITIAL_RESTOCK_FORM,
    locationId: defaultLocId,
    quantity: Math.max(1, product.deficit),
    reason: reasonOptions[0]?.value || "Stock replenishment",
  };

  return (
    <Dialog open={Boolean(product)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-md rounded-md">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold flex items-center gap-2">
            <GoogleIcon name="add_circle" className="text-base text-primary" />
            Quick Restock: {product.name}
          </DialogTitle>
        </DialogHeader>
        <Formik
          initialValues={initialValues}
          validationSchema={restockValidationSchema}
          onSubmit={async (values) => { await onSubmit(product, values); }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-3">
              <div className="text-xs bg-muted/40 border border-border rounded-md p-2.5 flex items-center justify-between">
                <span>Current Total: <strong className="font-mono">{product.stockQuantity} {product.unitSymbol}</strong></span>
                <span>Reorder Point: <strong className="font-mono">{product.minStockThreshold} {product.unitSymbol}</strong></span>
              </div>
              <CustomSelect
                label="Target Store / Warehouse *"
                value={values.locationId}
                options={locationOptions}
                onChange={(val) => setFieldValue("locationId", val)}
              />
              <FormikInput name="quantity" type="number" label={`Quantity to Add (${product.unitSymbol}) *`} />
              {reasonOptions.length > 0 ? (
                <CustomSelect
                  label="Restock Reason *"
                  value={values.reason}
                  options={reasonOptions}
                  onChange={(val) => setFieldValue("reason", val)}
                />
              ) : (
                <FormikInput name="reason" label="Restock Reason *" />
              )}
              <FormikInput name="notes" label="Notes (Optional)" placeholder="Invoice / PO reference..." />
              <DialogFooter className="gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  <GoogleIcon name="check" className="text-sm" />
                  <span>{isSubmitting ? "Restocking..." : "Confirm Restock"}</span>
                </Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
