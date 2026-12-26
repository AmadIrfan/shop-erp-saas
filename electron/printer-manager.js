const { execFile } = require("child_process");

function printSilent(tabManager, mainWindow, opts = {}) {
  const targetWc = tabManager?.getActiveWebContents?.() || mainWindow?.webContents;
  if (!targetWc || targetWc.isDestroyed()) {
    return Promise.resolve({ success: false, error: "No active print window available." });
  }

  const printOpts = {
    silent: opts.silent !== false,
    printBackground: true,
    copies: Math.max(1, Math.min(10, Number(opts.copies) || 1)),
  };
  if (opts.deviceName && String(opts.deviceName).trim()) {
    printOpts.deviceName = String(opts.deviceName).trim();
  }

  return new Promise((resolve) => {
    targetWc.print(printOpts, (success, failureReason) => {
      if (success) {
        resolve({ success: true });
      } else {
        resolve({ success: false, error: failureReason || "Printer rejected print job." });
      }
    });
  });
}

function kickCashDrawer(deviceName) {
  const printer = String(deviceName || "").trim();
  if (!printer) {
    return Promise.resolve({ success: false, error: "Select a Thermal Printer in Print Settings first." });
  }
  if (process.platform !== "win32") {
    return Promise.resolve({ success: false, error: "Raw ESC/POS drawer kick is currently supported on Windows only." });
  }

  const safePrinter = printer.replace(/'/g, "''");
  const psScript = `
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class RawPrinter {
  [StructLayout(LayoutKind.Sequential)] public struct DOCINFOA { [MarshalAs(UnmanagedType.LPStr)] public string pDocName; [MarshalAs(UnmanagedType.LPStr)] public string pOutputFile; [MarshalAs(UnmanagedType.LPStr)] public string pDataType; }
  [DllImport("winspool.Drv", EntryPoint="OpenPrinterA", SetLastError=true)] public static extern bool OpenPrinter(string szPrinter, out IntPtr hPrinter, IntPtr pd);
  [DllImport("winspool.Drv", SetLastError=true)] public static extern bool ClosePrinter(IntPtr hPrinter);
  [DllImport("winspool.Drv", EntryPoint="StartDocPrinterA", SetLastError=true)] public static extern bool StartDocPrinter(IntPtr hPrinter, Int32 level, ref DOCINFOA di);
  [DllImport("winspool.Drv", SetLastError=true)] public static extern bool EndDocPrinter(IntPtr hPrinter);
  [DllImport("winspool.Drv", SetLastError=true)] public static extern bool StartPagePrinter(IntPtr hPrinter);
  [DllImport("winspool.Drv", SetLastError=true)] public static extern bool EndPagePrinter(IntPtr hPrinter);
  [DllImport("winspool.Drv", SetLastError=true)] public static extern bool WritePrinter(IntPtr hPrinter, byte[] pBytes, Int32 dwCount, out Int32 dwWritten);
  public static bool Send(string printerName, byte[] bytes) {
    IntPtr h; if (!OpenPrinter(printerName, out h, IntPtr.Zero)) return false;
    var di = new DOCINFOA { pDocName = "CashDrawerKick", pDataType = "RAW" };
    bool ok = false;
    if (StartDocPrinter(h, 1, ref di)) {
      if (StartPagePrinter(h)) {
        int written;
        ok = WritePrinter(h, bytes, bytes.Length, out written);
        EndPagePrinter(h);
      }
      EndDocPrinter(h);
    }
    ClosePrinter(h);
    return ok;
  }
}
"@
$bytes = [byte[]](0x1B, 0x70, 0x00, 0x19, 0xFA)
if (-not [RawPrinter]::Send('${safePrinter}', $bytes)) { throw "Failed to send drawer pulse to printer." }
`;

  return new Promise((resolve) => {
    execFile("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", psScript], { timeout: 8000 }, (err, _stdout, stderr) => {
      if (err) {
        resolve({ success: false, error: (stderr || err.message || "Drawer kick failed").trim() });
      } else {
        resolve({ success: true });
      }
    });
  });
}

module.exports = { printSilent, kickCashDrawer };
