"use client";

import React, { useMemo } from "react";
import { Formik, Form } from "formik";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { CustomSelect } from "@/components/ui/custom-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import { INITIAL_TRANSFER_FORM } from "../constants";
import { transferValidationSchema } from "../validation/schema";
import type { LowStockProductItem, StockLocationSummary, TransferStockFormValues } from "../types";
import type { AuditReasonItem } from "@/features/products/types";

export interface LowStockTransferDialogProps {
  product: LowStockProductItem | null;
  locations: StockLocationSummary[];
  auditReasons: AuditReasonItem[];
  onClose: () => void;
  onSubmit: (product: LowStockProductItem, values: TransferStockFormValues) => Promise<void>;
}

export function LowStockTransferDialog({
  product,
  locations,
  auditReasons,
  onClose,
  onSubmit,
}: LowStockTransferDialogProps) {
  const reasonOptions = useMemo(() => {
    const filtered = auditReasons.filter((r) => r.category === "TRANSFER" || r.category === "STOCK");
    return (filtered.length > 0 ? filtered : auditReasons).map((r) => ({
      value: r.name,
      label: r.name,
    }));
  }, [auditReasons]);

  const locationOptions = useMemo(
    () =>
      locations.map((l) => {
        const curQty = product?.locationStocks.find((ls) => ls.locationId === l.id)?.quantity ?? 0;
        return { value: l.id, label: `${l.name} (${l.type}) — Stock: ${curQty}` };
      }),
    [locations, product]
  );

  if (!product) return null;

  const surplusLoc = product.locationStocks.find((ls) => ls.quantity > 0);
  const defaultDest = locations.find((l) => l.isDefault && l.id !== surplusLoc?.locationId) || locations.find((l) => l.id !== surplusLoc?.locationId);

  const initialValues: TransferStockFormValues = {
    ...INITIAL_TRANSFER_FORM,
    fromLocationId: surplusLoc?.locationId || locations[0]?.id || "",
    toLocationId: defaultDest?.id || "",
    quantity: Math.min(Math.max(1, product.deficit), Math.max(1, surplusLoc?.quantity || 1)),
    reason: reasonOptions[0]?.value || "Inter-warehouse transfer",
  };

  return (
    <Dialog open={Boolean(product)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-md rounded-md">
        <DialogHeader>
          <DialogTitle className="text-sm font-bold flex items-center gap-2">
            <GoogleIcon name="sync_alt" className="text-base text-primary" />
            Transfer Stock: {product.name}
          </DialogTitle>
        </DialogHeader>
        <Formik
          initialValues={initialValues}
          validationSchema={transferValidationSchema}
          onSubmit={async (values) => { await onSubmit(product, values); }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form className="space-y-3">
              <CustomSelect
                label="From Source Warehouse / Store *"
                value={values.fromLocationId}
                options={locationOptions}
                onChange={(val) => setFieldValue("fromLocationId", val)}
              />
              <CustomSelect
                label="To Destination Store / Location *"
                value={values.toLocationId}
                options={locationOptions}
                onChange={(val) => setFieldValue("toLocationId", val)}
              />
              <FormikInput name="quantity" type="number" label={`Quantity (${product.unitSymbol}) *`} />
              {reasonOptions.length > 0 ? (
                <CustomSelect
                  label="Transfer Reason *"
                  value={values.reason}
                  options={reasonOptions}
                  onChange={(val) => setFieldValue("reason", val)}
                />
              ) : (
                <FormikInput name="reason" label="Transfer Reason *" />
              )}
              <DialogFooter className="gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  <GoogleIcon name="sync_alt" className="text-sm" />
                  <span>{isSubmitting ? "Transferring..." : "Transfer Stock"}</span>
                </Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
