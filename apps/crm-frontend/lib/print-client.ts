import { toast } from "sonner";

export interface SilentPrintRequest {
  defaultPrintFormat?: string | null;
  thermalPrinterName?: string | null;
  a4PrinterName?: string | null;
  printCopies?: number | null;
}

export async function printWithSettings(cfg?: SilentPrintRequest | null): Promise<void> {
  const isA4 = cfg?.defaultPrintFormat === "STANDARD_A4";
  const deviceName = (isA4 ? cfg?.a4PrinterName : cfg?.thermalPrinterName) || "";
  const copies = Math.max(1, Number(cfg?.printCopies) || 1);

  if (window.electronAPI?.printSilent) {
    const res = await window.electronAPI.printSilent({
      deviceName: deviceName.trim() || undefined,
      copies,
      silent: Boolean(deviceName.trim()),
    });
    if (!res.success) {
      toast.error(res.error || "Failed to send job to printer.");
    }
    return;
  }

  window.print();
}

export async function kickCashDrawerClient(thermalPrinterName?: string | null): Promise<void> {
  if (!window.electronAPI?.kickCashDrawer) {
    toast.info("Cash drawer kick is available in the Desktop App.");
    return;
  }
  const res = await window.electronAPI.kickCashDrawer(thermalPrinterName || "");
  if (res.success) {
    toast.success("Cash drawer pulse sent.");
  } else {
    toast.error(res.error || "Could not kick cash drawer.");
  }
}
