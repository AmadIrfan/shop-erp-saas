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
import { FormikSelect } from "@/components/ui/formik-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { SelectOption } from "@/components/ui/custom-select";
import { stockTransferValidationSchema } from "../validation/schema";
import { AUDIT_REASON_PRESETS } from "../constants";
import type { ProductItem, StockTransferFormValues, AuditReasonItem } from "../types";

export interface StockTransferDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductItem | null;
  locations: Array<{ id: string; name: string; code: string; type: string }>;
  auditReasons?: AuditReasonItem[];
  onTransfer: (values: StockTransferFormValues) => Promise<boolean>;
}

export function StockTransferDialog({
  isOpen,
  onClose,
  product,
  locations,
  auditReasons,
  onTransfer,
}: StockTransferDialogProps) {
  const suggestedReasons = React.useMemo(() => {
    if (auditReasons && auditReasons.length > 0) {
      const filtered = auditReasons.filter((r) => r.category === "TRANSFER" || r.category === "STOCK");
      return (filtered.length > 0 ? filtered : auditReasons).map((r) => r.name);
    }
    return AUDIT_REASON_PRESETS;
  }, [auditReasons]);

  if (!product) return null;

  const initialValues: StockTransferFormValues = {
    productId: product.id,
    fromLocationId: locations[0]?.id || "",
    toLocationId: locations[1]?.id || "",
    quantity: 1,
    reason: "Front counter replenishment from godown",
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GoogleIcon name="sync_alt" className="text-primary text-xl" />
            Inter-Godown Stock Transfer
          </DialogTitle>
          <DialogDescription>
            Move stock for <span className="font-semibold text-foreground">{product.name}</span> across godowns with audit logging.
          </DialogDescription>
        </DialogHeader>

        <Formik<StockTransferFormValues>
          initialValues={initialValues}
          validationSchema={stockTransferValidationSchema}
          onSubmit={async (values, { setSubmitting }) => {
            const ok = await onTransfer(values);
            setSubmitting(false);
            if (ok) onClose();
          }}
        >
          {({ values, isSubmitting, setFieldValue }) => {
            const sourceStock =
              product.locations.find((l) => l.locationId === values.fromLocationId)?.quantity || 0;

            const fromOptions: SelectOption[] = locations.map((loc) => {
              const curQty =
                product.locations.find((l) => l.locationId === loc.id)?.quantity || 0;
              return {
                value: loc.id,
                label: `${loc.name} (${curQty})`,
                icon: "warehouse",
              };
            });

            const toOptions: SelectOption[] = locations
              .filter((loc) => loc.id !== values.fromLocationId)
              .map((loc) => {
                const curQty =
                  product.locations.find((l) => l.locationId === loc.id)?.quantity || 0;
                return {
                  value: loc.id,
                  label: `${loc.name} (${curQty})`,
                  icon: "warehouse",
                };
              });

            return (
              <Form className="space-y-3.5 py-1">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <FormikSelect
                      name="fromLocationId"
                      label="From Location *"
                      options={fromOptions}
                      triggerClassName="h-9 text-xs"
                    />
                    <span className="text-[11px] text-muted-foreground block">
                      Avail: <strong className="text-foreground">{sourceStock}</strong>
                    </span>
                  </div>

                  <div className="space-y-1">
                    <FormikSelect
                      name="toLocationId"
                      label="To Location *"
                      options={toOptions}
                      triggerClassName="h-9 text-xs"
                    />
                  </div>
                </div>

                <FormikInput
                  name="quantity"
                  type="number"
                  label="Transfer Quantity *"
                  min={1}
                  max={sourceStock}
                  placeholder="Enter quantity to transfer"
                />

                <div className="space-y-1.5">
                  <FormikInput
                    name="reason"
                    label="Audit Reason *"
                    placeholder="Why is this stock being transferred?"
                  />
                  <div className="flex flex-wrap gap-1">
                    {suggestedReasons.slice(0, 3).map((preset) => (
                      <Button key={preset} type="button" variant="outline" size="sm" onClick={() => setFieldValue("reason", preset)}>
                        {preset}
                      </Button>
                    ))}
                  </div>
                </div>

                <DialogFooter className="pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={isSubmitting || sourceStock < values.quantity}
                    className="gap-1.5"
                  >
                    <GoogleIcon name="sync_alt" className="text-base" />
                    {isSubmitting ? "Transferring..." : "Execute Transfer"}
                  </Button>
                </DialogFooter>
              </Form>
            );
          }}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
