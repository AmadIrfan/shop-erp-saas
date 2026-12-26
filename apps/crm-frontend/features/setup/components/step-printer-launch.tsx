"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { LabeledField } from "@/components/ui/labeled-field";
import { CustomSelect } from "@/components/ui/custom-select";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { SetupFormValues } from "../types";

export interface StepPrinterLaunchProps {
  values: SetupFormValues;
  setFieldValue: (field: string, value: unknown) => void;
}

export function StepPrinterLaunch({ values, setFieldValue }: StepPrinterLaunchProps) {
  const [printers, setPrinters] = React.useState<Array<{ value: string; label: string }>>([
    { value: "", label: "System Default / Configure Later" },
  ]);

  React.useEffect(() => {
    let active = true;
    void window.electronAPI?.getPrinters?.().then((list) => {
      if (!active || !Array.isArray(list)) return;
      const mapped = list.map((p) => ({
        value: p.name,
        label: `${p.displayName}${p.isDefault ? " (OS Default)" : ""}`,
      }));
      setPrinters([{ value: "", label: "System Default / Configure Later" }, ...mapped]);
    });
    return () => { active = false; };
  }, []);

  return (
    <div className="space-y-5">
      <div className="pb-2 border-b border-border/60">
        <h2 className="text-sm font-bold text-foreground">Hardware &amp; Ready to Launch</h2>
        <p className="text-[11px] text-muted-foreground">Select your printers now or skip and configure anytime in Settings.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <LabeledField label="Thermal Receipt Printer (80mm)" optional>
          <CustomSelect
            value={values.thermalPrinterName || ""}
            options={printers}
            onChange={(v) => setFieldValue("thermalPrinterName", v)}
          />
        </LabeledField>
        <LabeledField label="Standard A4 Invoice Printer" optional>
          <CustomSelect
            value={values.a4PrinterName || ""}
            options={printers}
            onChange={(v) => setFieldValue("a4PrinterName", v)}
          />
        </LabeledField>
      </div>

      <label className="flex items-start gap-2.5 p-3 rounded-md border border-border bg-muted/20 cursor-pointer">
        <input
          type="checkbox"
          checked={Boolean(values.loadSampleProducts)}
          onChange={(e) => setFieldValue("loadSampleProducts", e.target.checked)}
          className="mt-0.5"
        />
        <div>
          <p className="text-xs font-semibold text-foreground">Load 3 sample starter products for testing POS</p>
          <p className="text-[11px] text-muted-foreground">Lets you test barcode scanning, billing, and receipt printing immediately.</p>
        </div>
      </label>

      <div className="rounded-md border border-border p-3 bg-card space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="auto_awesome" className="text-sm text-primary" />
          Auto-Provisioned Defaults
        </p>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline" className="text-[10px]">Main Store &amp; Warehouses</Badge>
          <Badge variant="outline" className="text-[10px]">Cash, Card &amp; Wallet Tenders</Badge>
          <Badge variant="outline" className="text-[10px]">POS Shortcuts (F1–F11)</Badge>
          <Badge variant="outline" className="text-[10px]">Daily AES-256 Local Backup</Badge>
        </div>
      </div>
    </div>
  );
}
