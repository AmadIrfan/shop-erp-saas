"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LabeledField } from "@/components/ui/labeled-field";
import { CustomSelect } from "@/components/ui/custom-select";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { kickCashDrawerClient, printWithSettings } from "@/lib/print-client";
import { updatePrintAndDeviceSettingsAction } from "../actions";
import type { StoreMetadataSummary } from "@/features/dashboard/types";

const PRINT_FORMAT_OPTIONS = [
  { value: "THERMAL_80MM", label: "Thermal Receipt", description: "58mm / 80mm / 84mm roll", icon: "receipt" },
  { value: "STANDARD_A4", label: "Standard A4 Invoice", description: "Full-page business layout", icon: "description" },
];

const INVOICE_CODE_OPTIONS = [
  { value: "QR_CODE", label: "QR Code + ID", description: "2D QR with 10-digit ID", icon: "qr_code_2" },
  { value: "BARCODE", label: "Barcode + ID", description: "1D Barcode with 10-digit ID", icon: "barcode" },
];

const COPIES_OPTIONS = [{ value: "1", label: "1 Copy" }, { value: "2", label: "2 Copies" }, { value: "3", label: "3 Copies" }];
const AUTO_PRINT_OPTIONS = [{ value: "NO", label: "Preview First", icon: "visibility" }, { value: "YES", label: "Auto-Print", icon: "print" }];

export function SettingsPrintView({ store }: { store: StoreMetadataSummary | null }) {
  const [state, setState] = React.useState<{
    defaultPrintFormat: string; invoiceCodeType: string; printCopies: number;
    showStorePhone: boolean; showTaxNumber: boolean; showCashierName: boolean; showInvoiceNotes: boolean;
    autoPrintReceipt: boolean; receiptHeader: string; receiptFooter: string;
    thermalPrinterName: string; a4PrinterName: string;
    printers: Array<{ value: string; label: string }>; isSaving: boolean;
  }>({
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
    thermalPrinterName: store?.thermalPrinterName || "",
    a4PrinterName: store?.a4PrinterName || "",
    printers: [],
    isSaving: false,
  });

  React.useEffect(() => {
    let active = true;
    void window.electronAPI?.getPrinters?.().then((list) => {
      if (!active || !Array.isArray(list)) return;
      const opts = list.map((p) => ({ value: p.name, label: `${p.displayName}${p.isDefault ? " (OS Default)" : ""}` }));
      setState((p) => ({ ...p, printers: [{ value: "", label: "System Default / Ask on Print" }, ...opts] }));
    });
    return () => { active = false; };
  }, []);

  const printerOptions = React.useMemo(() => {
    const base = state.printers.length > 0 ? state.printers : [{ value: "", label: "System Default / Ask on Print" }];
    const extras = [state.thermalPrinterName, state.a4PrinterName].filter((v) => v && !base.some((o) => o.value === v)).map((v) => ({ value: v, label: v }));
    return [...base, ...extras];
  }, [state.printers, state.thermalPrinterName, state.a4PrinterName]);

  const handleSave = async () => {
    setState((p) => ({ ...p, isSaving: true }));
    await apiClient.execute(
      () => updatePrintAndDeviceSettingsAction({
        defaultPrintFormat: state.defaultPrintFormat, invoiceCodeType: state.invoiceCodeType, printCopies: state.printCopies,
        showStorePhone: state.showStorePhone, showTaxNumber: state.showTaxNumber, showCashierName: state.showCashierName,
        showInvoiceNotes: state.showInvoiceNotes, autoPrintReceipt: state.autoPrintReceipt,
        receiptHeader: state.receiptHeader, receiptFooter: state.receiptFooter,
        barcodePrefix: store?.barcodePrefix || "", barcodeSuffix: store?.barcodeSuffix || "ENTER",
        thermalPrinterName: state.thermalPrinterName, thermalPaperWidth: store?.thermalPaperWidth || "84mm",
        a4PrinterName: state.a4PrinterName,
      }),
      { loadingMessage: "Saving print settings...", successMessage: "Print settings updated in DB" }
    );
    setState((p) => ({ ...p, isSaving: false }));
  };

  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-4">
      <div className="border-b border-border/60 pb-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="print" className="text-primary text-base" />
          Invoice &amp; Receipt Print Customization
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <OptionButtonGroup label="Default Print Format" value={state.defaultPrintFormat} options={PRINT_FORMAT_OPTIONS} onChange={(v) => setState((p) => ({ ...p, defaultPrintFormat: v }))} />
        <OptionButtonGroup label="Invoice ID Code Format" value={state.invoiceCodeType} options={INVOICE_CODE_OPTIONS} onChange={(v) => setState((p) => ({ ...p, invoiceCodeType: v }))} />
        <OptionButtonGroup label="Print Copies" value={String(state.printCopies)} options={COPIES_OPTIONS} columns={3} onChange={(v) => setState((p) => ({ ...p, printCopies: Number(v) }))} />
        <OptionButtonGroup label="On Invoice Finalize" value={state.autoPrintReceipt ? "YES" : "NO"} options={AUTO_PRINT_OPTIONS} onChange={(v) => setState((p) => ({ ...p, autoPrintReceipt: v === "YES" }))} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <LabeledField label="Thermal Receipt Printer" optional>
          <CustomSelect value={state.thermalPrinterName} options={printerOptions} onChange={(v) => setState((p) => ({ ...p, thermalPrinterName: v }))} />
        </LabeledField>
        <LabeledField label="Standard A4 Printer" optional>
          <CustomSelect value={state.a4PrinterName} options={printerOptions} onChange={(v) => setState((p) => ({ ...p, a4PrinterName: v }))} />
        </LabeledField>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-md border border-border bg-muted/20 text-xs">
        <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={state.showStorePhone} onChange={(e) => setState((p) => ({ ...p, showStorePhone: e.target.checked }))} />Show Store Phone</label>
        <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={state.showTaxNumber} onChange={(e) => setState((p) => ({ ...p, showTaxNumber: e.target.checked }))} />Show Tax #</label>
        <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={state.showCashierName} onChange={(e) => setState((p) => ({ ...p, showCashierName: e.target.checked }))} />Show Cashier</label>
        <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={state.showInvoiceNotes} onChange={(e) => setState((p) => ({ ...p, showInvoiceNotes: e.target.checked }))} />Show Notes</label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <LabeledField label="Receipt Header Text" optional><Input value={state.receiptHeader} onChange={(e) => setState((p) => ({ ...p, receiptHeader: e.target.value }))} placeholder="Store tagline or branch address" className="h-8 text-xs" /></LabeledField>
        <LabeledField label="Receipt Footer Text" optional><Input value={state.receiptFooter} onChange={(e) => setState((p) => ({ ...p, receiptFooter: e.target.value }))} placeholder="Thank you for your business!" className="h-8 text-xs" /></LabeledField>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              void printWithSettings({
                defaultPrintFormat: state.defaultPrintFormat,
                thermalPrinterName: state.thermalPrinterName,
                a4PrinterName: state.a4PrinterName,
                printCopies: 1,
              })
            }
          >
            <GoogleIcon name="print" className="text-sm" />
            <span>Test Print</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void kickCashDrawerClient(state.thermalPrinterName)}
          >
            <GoogleIcon name="point_of_sale" className="text-sm" />
            <span>Kick Cash Drawer</span>
          </Button>
        </div>
        <Button type="button" size="sm" disabled={state.isSaving} onClick={() => void handleSave()}>
          <GoogleIcon name="save" className="text-sm" /><span>{state.isSaving ? "Saving..." : "Save Print Settings"}</span>
        </Button>
      </div>
    </Card>
  );
}
