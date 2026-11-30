import * as React from "react";
import { FormikInput } from "@/components/ui/formik-field";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { SetupStepProps } from "../types";

export function StepTaxReceipt({ values, setFieldValue }: SetupStepProps) {
  return (
    <div className="space-y-6 animate-in fade-in-50 duration-300">
      {/* 1. Tax Policy & Authority */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <div className="flex items-center gap-2">
            <GoogleIcon name="account_balance" className="text-primary text-base" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Tax Policy & Authority
            </h3>
          </div>
          <Badge variant="secondary" className="text-[10px] rounded-sm">
            FBR / Regional Tax
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormikInput
            name="taxName"
            label="Tax Name / Authority *"
            placeholder="e.g. GST (FBR), Standard Sales Tax"
          />
          <FormikInput
            name="taxRate"
            label="Standard Tax Percentage (%) *"
            placeholder="e.g. 18.00"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormikInput
            name="taxRegistrationNumber"
            label="Tax NTN / STRN Number"
            placeholder="e.g. NTN: 1234567-8 / STRN: 12-34-5678-901-23"
            description="Printed on customer invoices for legal tax compliance"
          />

          {/* Tax Inclusive Toggle */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground block">
              Tax Calculation Mode
            </Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={!values.taxInclusive ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("taxInclusive", false)}
                className={`text-xs h-9 justify-center ${
                  !values.taxInclusive ? "bg-primary/10 text-primary border-primary font-semibold" : ""
                }`}
              >
                Exclusive (+Tax)
              </Button>
              <Button
                type="button"
                variant={values.taxInclusive ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("taxInclusive", true)}
                className={`text-xs h-9 justify-center ${
                  values.taxInclusive ? "bg-primary/10 text-primary border-primary font-semibold" : ""
                }`}
              >
                Inclusive (in Price)
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Thermal Receipt Printer Setup */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 border-b border-border/60 pb-2">
          <GoogleIcon name="print" className="text-primary text-base" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Thermal Printer Configuration
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Paper Width */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground block">
              Paper Roll Width
            </Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={values.receiptPaperWidth === "80mm" ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("receiptPaperWidth", "80mm")}
                className={`text-xs h-9 justify-center ${
                  values.receiptPaperWidth === "80mm"
                    ? "bg-primary/10 text-primary border-primary font-semibold ring-1 ring-primary"
                    : ""
                }`}
              >
                80mm (Standard POS)
              </Button>
              <Button
                type="button"
                variant={values.receiptPaperWidth === "58mm" ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("receiptPaperWidth", "58mm")}
                className={`text-xs h-9 justify-center ${
                  values.receiptPaperWidth === "58mm"
                    ? "bg-primary/10 text-primary border-primary font-semibold ring-1 ring-primary"
                    : ""
                }`}
              >
                58mm (Compact Mini)
              </Button>
            </div>
          </div>

          {/* Receipt Toggles */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground block">
              Receipt Header Details
            </Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={values.showContactOnReceipt ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("showContactOnReceipt", !values.showContactOnReceipt)}
                className={`text-xs h-9 justify-center gap-1.5 ${
                  values.showContactOnReceipt ? "bg-primary/10 text-primary border-primary font-semibold" : "opacity-70"
                }`}
              >
                <GoogleIcon name={values.showContactOnReceipt ? "check" : "close"} className="text-sm" />
                <span>Contact & Address</span>
              </Button>

              <Button
                type="button"
                variant={values.showTaxNumberOnReceipt ? "secondary" : "outline"}
                size="sm"
                onClick={() => setFieldValue("showTaxNumberOnReceipt", !values.showTaxNumberOnReceipt)}
                className={`text-xs h-9 justify-center gap-1.5 ${
                  values.showTaxNumberOnReceipt ? "bg-primary/10 text-primary border-primary font-semibold" : "opacity-70"
                }`}
              >
                <GoogleIcon name={values.showTaxNumberOnReceipt ? "check" : "close"} className="text-sm" />
                <span>NTN / Tax Number</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Receipt Notices & Policies */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 border-b border-border/60 pb-2">
          <GoogleIcon name="description" className="text-primary text-base" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Receipt Header & Footer Policy
          </h3>
        </div>

        <div className="space-y-3">
          <FormikInput
            name="receiptHeader"
            label="Receipt Top Notice"
            placeholder={values.storeName ? `${values.storeName} - Welcome` : "Bismillah-ir-Rahman-ir-Rahim"}
            description="Printed at the very top of each customer receipt"
          />
          <FormikInput
            name="receiptFooter"
            label="Receipt Footer Exchange Policy"
            placeholder="Thank you for shopping with us! Exchange valid within 7 days."
            description="Printed at the bottom above the barcode"
          />
        </div>
      </div>
    </div>
  );
}
