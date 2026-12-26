import { showToast } from "@/lib/toast";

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
      const msg = (res.error || "").trim();
      if (msg && !/cancel/i.test(msg)) {
        showToast.error(msg);
      }
    }
    return;
  }

  window.print();
}

export async function kickCashDrawerClient(thermalPrinterName?: string | null): Promise<void> {
  if (!window.electronAPI?.kickCashDrawer) {
    showToast.info("Cash drawer kick is available in the Desktop App.");
    return;
  }
  const res = await window.electronAPI.kickCashDrawer(thermalPrinterName || "");
  if (res.success) {
    showToast.success("Cash drawer pulse sent.");
  } else {
    showToast.error(res.error || "Could not kick cash drawer.");
  }
}
