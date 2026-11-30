"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GoogleIcon } from "@/components/ui/google-icon";
import { useBackupHandlers } from "../handlers/use-backup-handlers";

export function StepBackupImport() {
  const {
    state,
    handleSelectSample,
    handleFileChange,
    handleRestore,
    handleClear,
  } = useBackupHandlers();

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const backup = state.selectedBackup;

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-300">
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <GoogleIcon name="cloud_download" className="text-indigo-500 text-2xl" />
          <span>Import Store from Backup</span>
        </h2>
        <p className="text-xs text-muted-foreground">
          Restore store settings, inventory products, categories, and customer Khata ledgers from a JSON file.
        </p>
      </div>

      {!backup ? (
        <div className="space-y-4">
          {/* File Upload Zone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border/80 hover:border-indigo-500/60 rounded-md p-8 text-center cursor-pointer transition-all bg-card/40 hover:bg-card/70 group"
          >
            <Input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="h-12 w-12 rounded-md bg-indigo-500/10 text-indigo-500 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <GoogleIcon name="upload_file" className="text-2xl" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">Click to upload backup file</h3>
            <p className="text-xs text-muted-foreground mt-1">Supports JSON store backup exports (.json)</p>
          </div>

          {/* Sample Store Quick Loader */}
          <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-md border border-border bg-card/60 gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-md bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <GoogleIcon name="storefront" className="text-xl" />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">Don&apos;t have a backup yet?</p>
                <p className="text-[11px] text-muted-foreground">Load sample Pakistani grocery superstore data with Khata accounts.</p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSelectSample}
              className="text-xs shrink-0 gap-1.5 border-border hover:bg-emerald-500/10 hover:text-emerald-500"
            >
              <GoogleIcon name="auto_fix_high" className="text-sm" />
              <span>Load Sample Store</span>
            </Button>
          </div>
        </div>
      ) : (
        /* Preview Card When Backup is Loaded */
        <div className="space-y-4 rounded-md border border-border bg-card/80 p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <div>
              <span className="text-[10px] font-mono uppercase text-indigo-500 font-bold tracking-wider">Backup Ready to Restore</span>
              <h3 className="text-lg font-bold text-foreground mt-0.5">{backup.store.storeName}</h3>
              <p className="text-xs text-muted-foreground">Branch: {String(backup.store.branchCode || "MAIN-01")} · Currency: {String(backup.store.currencyCode || "USD")} ({String(backup.store.currencySymbol || "$")})</p>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={handleClear} className="text-xs text-muted-foreground hover:text-foreground">
              <GoogleIcon name="close" className="text-sm mr-1" />
              <span>Change File</span>
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-3 py-2 text-center">
            <div className="p-3 rounded-md bg-muted/50 border border-border/40">
              <span className="text-lg font-bold font-mono text-foreground block">{backup.categories?.length || 0}</span>
              <span className="text-[11px] text-muted-foreground">Categories</span>
            </div>
            <div className="p-3 rounded-md bg-muted/50 border border-border/40">
              <span className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 block">{backup.products?.length || 0}</span>
              <span className="text-[11px] text-muted-foreground">Products</span>
            </div>
            <div className="p-3 rounded-md bg-muted/50 border border-border/40">
              <span className="text-lg font-bold font-mono text-amber-600 dark:text-amber-400 block">{backup.customers?.length || 0}</span>
              <span className="text-[11px] text-muted-foreground">Khata Accounts</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border/60">
            <Button asChild variant="outline" size="sm" className="text-xs">
              <Link href="/setup?step=1">
                <GoogleIcon name="arrow_back" className="text-sm mr-1" />
                <span>Switch to Manual Setup</span>
              </Link>
            </Button>

            <Button
              type="button"
              onClick={handleRestore}
              disabled={state.isRestoring}
              className="gap-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-500/25"
            >
              <GoogleIcon name="database" className="text-base" />
              <span>{state.isRestoring ? "Restoring Database..." : "Confirm & Restore Store"}</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
