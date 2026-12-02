"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LabeledField } from "@/components/ui/labeled-field";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { updatePrintAndDeviceSettingsAction } from "../actions";
import type { StoreMetadataSummary } from "@/features/dashboard/types";

const SCANNER_SUFFIX_OPTIONS = [
  { value: "ENTER", label: "Enter Key (CR/LF)", description: "Standard USB scanner" },
  { value: "TAB", label: "Tab Key", description: "Tab-delimited scanner" },
];

const THERMAL_WIDTH_OPTIONS = [
  { value: "84mm", label: "84mm Roll", description: "Wide retail thermal" },
  { value: "80mm", label: "80mm Roll", description: "Standard retail thermal" },
  { value: "58mm", label: "58mm Roll", description: "Compact mobile thermal" },
];

export function SettingsDevicesView({ store }: { store: StoreMetadataSummary | null }) {
  const [state, setState] = React.useState<{
    barcodePrefix: string;
    barcodeSuffix: string;
    thermalPrinterName: string;
    thermalPaperWidth: string;
    a4PrinterName: string;
    isSaving: boolean;
  }>({
    barcodePrefix: store?.barcodePrefix || "",
    barcodeSuffix: store?.barcodeSuffix || "ENTER",
    thermalPrinterName: store?.thermalPrinterName || "",
    thermalPaperWidth: store?.thermalPaperWidth || "84mm",
    a4PrinterName: store?.a4PrinterName || "",
    isSaving: false,
  });

  const handleSave = async () => {
    setState((p) => ({ ...p, isSaving: true }));
    await apiClient.execute(
      () => updatePrintAndDeviceSettingsAction({
        defaultPrintFormat: store?.defaultPrintFormat || "THERMAL_80MM",
        invoiceCodeType: store?.invoiceCodeType || "QR_CODE",
        printCopies: store?.printCopies || 1,
        showStorePhone: store?.showStorePhone ?? true,
        showTaxNumber: store?.showTaxNumber ?? true,
        showCashierName: store?.showCashierName ?? true,
        showInvoiceNotes: store?.showInvoiceNotes ?? true,
        autoPrintReceipt: Boolean(store?.autoPrintReceipt),
        receiptHeader: store?.receiptHeader || "",
        receiptFooter: store?.receiptFooter || "",
        barcodePrefix: state.barcodePrefix,
        barcodeSuffix: state.barcodeSuffix,
        thermalPrinterName: state.thermalPrinterName,
        thermalPaperWidth: state.thermalPaperWidth,
        a4PrinterName: state.a4PrinterName,
      }),
      { loadingMessage: "Saving device settings...", successMessage: "Devices configuration saved" }
    );
    setState((p) => ({ ...p, isSaving: false }));
  };

  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-4">
      <div className="border-b border-border/60 pb-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="barcode_scanner" className="text-primary text-base" />
          Hardware &amp; Peripherals (Barcode Scanner &amp; Printers)
        </span>
      </div>

      <OptionButtonGroup label="Barcode Scanner Terminator" value={state.barcodeSuffix} options={SCANNER_SUFFIX_OPTIONS} onChange={(v) => setState((p) => ({ ...p, barcodeSuffix: v }))} />

      <OptionButtonGroup label="Thermal Printer Paper Width" value={state.thermalPaperWidth} options={THERMAL_WIDTH_OPTIONS} columns={3} onChange={(v) => setState((p) => ({ ...p, thermalPaperWidth: v }))} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <LabeledField label="Barcode Prefix" optional><Input value={state.barcodePrefix} onChange={(e) => setState((p) => ({ ...p, barcodePrefix: e.target.value }))} placeholder="Optional prefix" className="h-8 text-xs font-mono" /></LabeledField>
        <LabeledField label="Thermal Printer Name" optional><Input value={state.thermalPrinterName} onChange={(e) => setState((p) => ({ ...p, thermalPrinterName: e.target.value }))} placeholder="e.g. Epson TM-T88V" className="h-8 text-xs" /></LabeledField>
        <LabeledField label="A4 Laser/Inkjet Printer" optional><Input value={state.a4PrinterName} onChange={(e) => setState((p) => ({ ...p, a4PrinterName: e.target.value }))} placeholder="e.g. HP LaserJet" className="h-8 text-xs" /></LabeledField>
      </div>

      <div className="flex justify-end border-t border-border/60 pt-3">
        <Button type="button" size="sm" disabled={state.isSaving} onClick={() => void handleSave()}>
          <GoogleIcon name="save" className="text-sm" /><span>Save Devices</span>
        </Button>
      </div>
    </Card>
  );
}
