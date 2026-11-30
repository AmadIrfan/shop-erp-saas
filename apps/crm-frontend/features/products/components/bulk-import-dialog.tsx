"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { bulkImportProductsAction } from "../actions/bulk-import-actions";
import { downloadProductsCsvTemplate, parseProductsCsv } from "../lib/csv-import";
import { BulkImportPreviewTable } from "./bulk-import-preview-table";
import type { BulkImportResponse, BulkImportRowPayload, CategoryItem } from "../types";

export interface BulkImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryItem[];
  onImported: () => Promise<void>;
}

interface BulkImportState {
  fileName: string;
  rows: BulkImportRowPayload[];
  parseErrors: string[];
  autoCreateCategories: boolean;
  duplicateMode: "skip" | "update";
  isImporting: boolean;
  result: BulkImportResponse | null;
}

const INITIAL_STATE: BulkImportState = {
  fileName: "",
  rows: [],
  parseErrors: [],
  autoCreateCategories: true,
  duplicateMode: "skip",
  isImporting: false,
  result: null,
};

export function BulkImportDialog({
  isOpen,
  onClose,
  categories,
  onImported,
}: BulkImportDialogProps) {
  const [state, setState] = React.useState<BulkImportState>(INITIAL_STATE);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const existingCategoryNames = React.useMemo(
    () => new Set(categories.map((c) => c.name.toLowerCase())),
    [categories]
  );

  const newCategoriesCount = React.useMemo(() => {
    const missing = new Set<string>();
    state.rows.forEach((r) => {
      if (r.category && !existingCategoryNames.has(r.category.toLowerCase())) {
        missing.add(r.category.toLowerCase());
      }
    });
    return missing.size;
  }, [state.rows, existingCategoryNames]);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const { rows, parseErrors } = parseProductsCsv(text);
    setState((prev) => ({
      ...prev,
      fileName: file.name,
      rows,
      parseErrors,
      result: null,
    }));
  };

  const handleImport = async () => {
    if (state.rows.length === 0) return;
    setState((prev) => ({ ...prev, isImporting: true }));
    const res = await apiClient.execute(
      () =>
        bulkImportProductsAction({
          rows: state.rows,
          autoCreateCategories: state.autoCreateCategories,
          duplicateMode: state.duplicateMode,
        }),
      {
        loadingMessage: `Importing ${state.rows.length} products...`,
        successMessage: "Bulk CSV import completed!",
        toastId: "bulk-import-toast",
      }
    );
    setState((prev) => ({
      ...prev,
      isImporting: false,
      result: res.success && res.data ? res.data : prev.result,
    }));
    if (res.success) await onImported();
  };

  const handleClose = () => {
    setState(INITIAL_STATE);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-3xl max-h-[88vh] flex flex-col rounded-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm">
            <GoogleIcon name="upload_file" className="text-primary text-base" />
            <span>Bulk Product &amp; Category CSV Import</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Download the CSV template, fill in products (with categories, units, loose rates &amp; stock), and upload.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 overflow-y-auto pr-1 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-md border border-border bg-muted/30">
            <div className="flex items-center gap-2">
              <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => { void handleFileChange(e.target.files?.[0]); e.target.value = ""; }} />
              <Button type="button" size="sm" variant="outline" onClick={() => fileRef.current?.click()} className="h-8 text-xs gap-1.5">
                <GoogleIcon name="upload" className="text-sm text-primary" />
                <span>{state.fileName || "Choose CSV File"}</span>
              </Button>
              {state.rows.length > 0 && <Badge variant="secondary" className="text-[11px]">{state.rows.length} valid rows</Badge>}
              {newCategoriesCount > 0 && state.autoCreateCategories && (
                <Badge variant="outline" className="text-[11px] text-primary border-primary/40">+{newCategoriesCount} new categories</Badge>
              )}
            </div>

            <Button type="button" size="sm" variant="outline" onClick={downloadProductsCsvTemplate} className="h-8 text-xs gap-1.5">
              <GoogleIcon name="download" className="text-sm text-primary" />
              <span>Download CSV Template</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs px-1">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={state.autoCreateCategories} onChange={(e) => setState((p) => ({ ...p, autoCreateCategories: e.target.checked }))} className="rounded-sm border-border" />
              <span>Auto-create missing categories &amp; subcategories</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={state.duplicateMode === "update"} onChange={(e) => setState((p) => ({ ...p, duplicateMode: e.target.checked ? "update" : "skip" }))} className="rounded-sm border-border" />
              <span>Update existing SKUs (otherwise skip)</span>
            </label>
          </div>

          {state.parseErrors.length > 0 && (
            <div className="p-2.5 rounded-md border border-destructive/30 bg-destructive/10 text-xs text-destructive space-y-1">
              {state.parseErrors.slice(0, 5).map((err, idx) => (
                <p key={idx}>{err}</p>
              ))}
            </div>
          )}

          {state.result && (
            <div className="p-3 rounded-md border border-emerald-500/30 bg-emerald-500/10 text-xs space-y-1">
              <p className="font-semibold text-foreground">
                Import Summary: {state.result.created} created • {state.result.updated} updated • {state.result.skipped} skipped • {state.result.categoriesCreated} categories created
              </p>
              {state.result.errors.slice(0, 5).map((e, i) => (
                <p key={i} className="text-destructive">Row {e.row} ({e.sku}): {e.message}</p>
              ))}
            </div>
          )}

          <BulkImportPreviewTable rows={state.rows} />
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={handleClose} disabled={state.isImporting}>
            Close
          </Button>
          <Button type="button" size="sm" onClick={handleImport} disabled={state.isImporting || state.rows.length === 0}>
            <GoogleIcon name="cloud_upload" className="text-sm" />
            <span>{state.isImporting ? "Importing..." : `Import ${state.rows.length} Products`}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
