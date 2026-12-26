"use client";

import * as React from "react";
import { FormikInput } from "@/components/ui/formik-field";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PaymentMethodsGrid } from "./payment-methods-grid";
import type { SetupStepProps } from "../types";

export function StepPosBillingReceipt({
  values,
  setFieldValue,
  dbPaymentMethods,
}: SetupStepProps) {
  return (
    <div className="space-y-6">
      {/* 1. Terminal / Cashier Billing Register */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 border-b border-border/60 pb-2">
          <GoogleIcon name="point_of_sale" className="text-primary text-base" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            POS Billing Terminal *
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormikInput
            name="registerCode"
            label="Terminal / Register Code *"
            placeholder="POS-01"
          />
          <FormikInput
            name="registerName"
            label="Counter Register Name *"
            placeholder="Main Shop Office Counter"
          />
        </div>
      </div>

      {/* 2. Active Payment Tenders (From PostgreSQL DB) */}
      <PaymentMethodsGrid
        dbPaymentMethods={dbPaymentMethods}
        selectedCodes={values.enabledPaymentMethodCodes || []}
        onChange={(codes) => setFieldValue("enabledPaymentMethodCodes", codes)}
      />

      {/* 3. Tax Policy Configuration */}
      <div className="space-y-3 border-t border-border/60 pt-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-2">
          <GoogleIcon name="account_balance" className="text-primary text-base" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Sales Tax Rules *
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <FormikInput
            name="taxName"
            label="Tax Authority / Name *"
            placeholder="e.g. GST (FBR)"
          />
          <FormikInput
            name="taxRate"
            label="Tax Percentage (%) *"
            placeholder="18.00"
          />
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground block">
              Calculation Mode
            </Label>
            <div className="grid grid-cols-2 gap-1.5">
              <Button
                type="button"
                variant={!values.taxInclusive ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("taxInclusive", false)}
                className={`text-xs h-9 ${!values.taxInclusive ? "bg-primary/10 text-primary border-primary font-semibold" : ""}`}
              >
                Exclusive
              </Button>
              <Button
                type="button"
                variant={values.taxInclusive ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("taxInclusive", true)}
                className={`text-xs h-9 ${values.taxInclusive ? "bg-primary/10 text-primary border-primary font-semibold" : ""}`}
              >
                Inclusive
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Thermal Receipt Customization */}
      <div className="space-y-3 border-t border-border/60 pt-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-2">
          <GoogleIcon name="print" className="text-primary text-base" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Thermal Receipt Settings
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground block">Paper Roll Width</Label>
            <div className="grid grid-cols-3 gap-2">
              <Button
                type="button"
                variant={values.receiptPaperWidth === "84mm" ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("receiptPaperWidth", "84mm")}
                className={`text-xs h-9 ${values.receiptPaperWidth === "84mm" ? "bg-primary/10 text-primary border-primary font-semibold ring-1 ring-primary" : ""}`}
              >
                84mm (Wide)
              </Button>
              <Button
                type="button"
                variant={values.receiptPaperWidth === "80mm" ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("receiptPaperWidth", "80mm")}
                className={`text-xs h-9 ${values.receiptPaperWidth === "80mm" ? "bg-primary/10 text-primary border-primary font-semibold ring-1 ring-primary" : ""}`}
              >
                80mm (Standard)
              </Button>
              <Button
                type="button"
                variant={values.receiptPaperWidth === "58mm" ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("receiptPaperWidth", "58mm")}
                className={`text-xs h-9 ${values.receiptPaperWidth === "58mm" ? "bg-primary/10 text-primary border-primary font-semibold ring-1 ring-primary" : ""}`}
              >
                58mm (Compact)
              </Button>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground block">Customer Receipt Notices</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={values.showContactOnReceipt ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("showContactOnReceipt", !values.showContactOnReceipt)}
                className={`text-xs h-9 gap-1.5 ${values.showContactOnReceipt ? "bg-primary/10 text-primary border-primary font-semibold" : "opacity-70"}`}
              >
                <GoogleIcon name={values.showContactOnReceipt ? "check" : "close"} className="text-sm" />
                <span>Show Contact</span>
              </Button>
              <Button
                type="button"
                variant={values.showTaxNumberOnReceipt ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("showTaxNumberOnReceipt", !values.showTaxNumberOnReceipt)}
                className={`text-xs h-9 gap-1.5 ${values.showTaxNumberOnReceipt ? "bg-primary/10 text-primary border-primary font-semibold" : "opacity-70"}`}
              >
                <GoogleIcon name={values.showTaxNumberOnReceipt ? "check" : "close"} className="text-sm" />
                <span>Show NTN</span>
              </Button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormikInput
            name="receiptHeader"
            label="Receipt Top Greeting"
            placeholder="Bismillah-ir-Rahman-ir-Rahim"
          />
          <FormikInput
            name="receiptFooter"
            label="Receipt Bottom Exchange Policy"
            placeholder="Shukriya! Thank you for shopping with us. JazakAllah Khair."
          />
        </div>
      </div>
    </div>
  );
}

