"use client";

import * as React from "react";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Badge } from "@/components/ui/badge";
import type { SetupFormValues } from "../types";

export interface ThermalReceiptPreviewProps {
  values: SetupFormValues;
}

export function ThermalReceiptPreview({ values }: ThermalReceiptPreviewProps) {
  const is58mm = values.receiptPaperWidth === "58mm";
  const currSym = values.currencySymbol || "Rs";
  const isPrefix = values.symbolPlacement === "PREFIX";
  const decimals = values.decimalPlaces ?? 2;

  const formatPrice = (amt: number) => {
    const formattedNum = amt.toFixed(decimals);
    return isPrefix ? `${currSym} ${formattedNum}` : `${formattedNum} ${currSym}`;
  };

  const taxRateNum = parseFloat(values.taxRate || "0") || 0;
  const subtotal = 1850;
  const taxAmount = values.taxInclusive
    ? (subtotal * taxRateNum) / (100 + taxRateNum)
    : (subtotal * taxRateNum) / 100;
  const grandTotal = values.taxInclusive ? subtotal : subtotal + taxAmount;

  const primaryMethodCode = values.enabledPaymentMethodCodes?.[0] || "CASH";
  const primaryPaymentMethod =
    primaryMethodCode === "CASH"
      ? "CASH (PKR)"
      : primaryMethodCode === "CARD"
      ? "DEBIT/CREDIT CARD"
      : primaryMethodCode === "RAAST"
      ? "RAAST INSTANT QR"
      : primaryMethodCode === "JAZZCASH"
      ? "JAZZCASH TILL"
      : primaryMethodCode === "EASYPAISA"
      ? "EASYPAISA QR"
      : primaryMethodCode;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <GoogleIcon name="receipt_long" className="text-primary text-base" />
          <span>Thermal Print Preview</span>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono rounded-sm">
          {values.receiptPaperWidth || "80mm"} Paper Roll
        </Badge>
      </div>

      {/* Simulated Thermal Paper Roll with perforated paper tear edges */}
      <div className="relative mx-auto w-full transition-all duration-300">
        {/* Top Perforation / Paper Tear Line */}
        <div className="h-2 w-full bg-repeating-linear-gradient from-transparent via-border to-transparent bg-[length:8px_2px]" />

        {/* Paper Body */}
        <div
          className={`mx-auto bg-zinc-50 dark:bg-zinc-100 text-zinc-950 p-5 rounded-sm shadow-md border border-zinc-300 font-mono text-[11px] leading-tight transition-all duration-300 select-none ${
            is58mm ? "max-w-[270px] text-[10px]" : "max-w-[340px]"
          }`}
        >
          {/* Header Notice */}
          {values.receiptHeader && (
            <p className="text-center font-semibold text-[10px] text-zinc-700 mb-1.5 uppercase tracking-wide">
              {values.receiptHeader}
            </p>
          )}

          {/* Business Name & Branch */}
          <div className="text-center pb-2 border-b border-dashed border-zinc-400">
            <h4 className="text-sm font-black uppercase tracking-tight text-zinc-950">
              {values.storeName || "SHOP / STORE NAME"}
            </h4>
            <p className="text-[10px] text-zinc-600 mt-0.5">
              Branch: {values.branchCode || "MAIN-01"}
            </p>
            {values.showContactOnReceipt && (
              <div className="text-[10px] text-zinc-600 mt-0.5 space-y-0.5">
                {values.phone && <p>Tel: {values.phone}</p>}
                {values.address && <p className="line-clamp-2">{values.address}</p>}
              </div>
            )}
            {values.showTaxNumberOnReceipt && values.taxRegistrationNumber && (
              <p className="text-[9px] font-bold text-zinc-700 mt-1">
                {values.taxRegistrationNumber}
              </p>
            )}
          </div>

          {/* Invoice Meta */}
          <div className="py-2 border-b border-dashed border-zinc-400 text-[10px] text-zinc-600 flex justify-between">
            <div>
              <p>Receipt #: <span className="font-bold text-zinc-900">002481</span></p>
              <p>Cashier: {values.ownerName || "Master Admin"}</p>
            </div>
            <div className="text-right">
              <p>Date: {new Date().toLocaleDateString()}</p>
              <p>Time: 14:32</p>
            </div>
          </div>

          {/* Sample Line Items */}
          <div className="py-2 space-y-1.5 border-b border-dashed border-zinc-400 text-[10px]">
            <div className="flex justify-between font-bold text-zinc-800 pb-0.5">
              <span>Item & Qty</span>
              <span>Amount</span>
            </div>
            <div className="flex justify-between">
              <span>Basmati Rice (2kg) x 1</span>
              <span>{formatPrice(450)}</span>
            </div>
            <div className="flex justify-between">
              <span>Cooking Oil 1L x 2</span>
              <span>{formatPrice(980)}</span>
            </div>
            <div className="flex justify-between">
              <span>Fresh Milk 1L x 2</span>
              <span>{formatPrice(420)}</span>
            </div>
          </div>

          {/* Calculation Summary */}
          <div className="py-2 space-y-1 text-[10px] border-b border-dashed border-zinc-400">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal:</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>
                {values.taxName || "Sales Tax"} ({values.taxRate || "0"}%
                {values.taxInclusive ? " incl." : ""}):
              </span>
              <span>{formatPrice(taxAmount)}</span>
            </div>
            <div className="flex justify-between text-xs font-black text-zinc-950 pt-1 border-t border-zinc-400">
              <span>TOTAL DUE:</span>
              <span className="text-sm font-black">{formatPrice(grandTotal)}</span>
            </div>
          </div>

          {/* Payment Tender & Change */}
          <div className="py-1.5 text-[9px] text-zinc-600 flex justify-between border-b border-dashed border-zinc-400">
            <span>Payment Tender: {primaryPaymentMethod}</span>
            <span>Change: {formatPrice(0)}</span>
          </div>

          {/* Bold PAID Stamp with Payment Method */}
          <div className="my-2 py-1.5 px-3 border-2 border-zinc-950 rounded-xs text-center font-black">
            <div className="text-xs uppercase tracking-widest text-zinc-950">
              *** PAID ***
            </div>
            <p className="text-[9px] font-mono font-bold text-zinc-700 mt-0.5">
              SETTLED VIA {primaryPaymentMethod}
            </p>
          </div>

          {/* Barcode & Footer Policy */}
          <div className="text-center pt-2 mt-1 border-t border-dashed border-zinc-400 space-y-1">
            {values.receiptFooter && (
              <p className="text-[9px] text-zinc-700 italic px-2">
                &ldquo;{values.receiptFooter}&rdquo;
              </p>
            )}
            {/* Simulated 1D Barcode */}
            <div className="pt-1.5 flex flex-col items-center justify-center">
              <div className="flex gap-0.5 h-6 items-end">
                {[4, 2, 3, 1, 4, 2, 1, 3, 2, 4, 1, 3, 2, 4, 1, 3, 2, 4, 1, 2, 3, 4, 1, 2].map((w, i) => (
                  <div
                    key={i}
                    className="bg-zinc-900"
                    style={{ width: `${w}px`, height: "100%" }}
                  />
                ))}
              </div>
              <span className="text-[8px] tracking-widest text-zinc-600 mt-0.5">
                *002481-9921*
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

