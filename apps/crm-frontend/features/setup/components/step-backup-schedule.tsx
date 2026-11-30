"use client";

import * as React from "react";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BACKUP_DESTINATION_OPTIONS,
  BACKUP_FREQUENCY_OPTIONS,
  BACKUP_RETENTION_PRESETS,
} from "../constants";
import type { SetupStepProps } from "../types";

export function StepBackupSchedule({ values, setFieldValue }: SetupStepProps) {
  const folderInputRef = React.useRef<HTMLInputElement>(null);

  const handleFolderSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files?.[0]) {
      const first = files[0] as unknown as { path?: string; webkitRelativePath?: string };
      const pathStr = first.path
        ? first.path.substring(0, Math.max(first.path.lastIndexOf("/"), first.path.lastIndexOf("\\")))
        : first.webkitRelativePath ? `D:\\${first.webkitRelativePath.split("/")[0]}` : "";
      if (pathStr) setFieldValue("destinationPath", pathStr);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-300">
      <div className="space-y-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
          <GoogleIcon name="cloud_sync" className="text-primary text-base" />
          <span>Automated Backup & Ledger Protection</span>
          <span className="text-destructive font-bold text-sm">*</span>
        </h3>
        <p className="text-[11px] text-muted-foreground">
          Safeguard your store ledgers, customer Khata, inventory, and sales history with scheduled automated backups.
        </p>
      </div>

      {/* 1. Destination Selection */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold text-foreground flex items-center gap-1">
          <span>Backup Storage Destination *</span>
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {BACKUP_DESTINATION_OPTIONS.map((dest) => (
            <Button
              type="button"
              variant={values.backupDestination === dest.id ? "secondary" : "outline"}
              key={dest.id}
              onClick={() => setFieldValue("backupDestination", dest.id)}
              className={`h-auto p-2.5 rounded-md border text-left flex flex-col items-start whitespace-normal ${
                values.backupDestination === dest.id ? "bg-primary/10 border-primary ring-1 ring-primary shadow-xs" : "bg-card border-border hover:bg-accent/40"
              }`}
            >
              <div className="flex items-center gap-2 mb-1 w-full">
                <GoogleIcon name={dest.icon} className={`text-base ${values.backupDestination === dest.id ? "text-primary font-bold" : "text-muted-foreground"}`} />
                <span className="font-bold text-xs text-foreground">{dest.label}</span>
              </div>
              <p className="text-[10px] text-muted-foreground line-clamp-2 leading-tight font-normal">{dest.desc}</p>
            </Button>
          ))}
        </div>

        {/* Path Input with Folder Picker */}
        <div className="space-y-1.5 pt-1.5">
          <Label className="text-[11px] font-medium text-foreground flex items-center justify-between">
            <span className="flex items-center gap-1">
              <span>Target Folder Path</span>
              <span className="text-destructive font-bold text-xs">*</span>
            </span>
            <span className="text-[10px] text-muted-foreground">Pick from PC or type custom path</span>
          </Label>

          <div className="flex items-center gap-2">
            <Input
              type="text"
              value={values.destinationPath}
              onChange={(e) => setFieldValue("destinationPath", e.target.value)}
              placeholder="e.g. D:\ShopPOS_Backups or /var/backups/shop-pos"
              className="h-9 font-mono text-xs flex-1"
            />
            <input
              ref={folderInputRef}
              type="file"
              {...({ webkitdirectory: "", directory: "" } as React.InputHTMLAttributes<HTMLInputElement>)}
              onChange={handleFolderSelect}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => folderInputRef.current?.click()}
              className="h-9 text-xs px-3 gap-1.5 shrink-0 border-border hover:border-primary"
            >
              <GoogleIcon name="folder_open" className="text-sm" />
              <span>Browse Folder...</span>
            </Button>
          </div>
        </div>
      </div>

      {/* 2. Frequency & Timing */}
      <div className="space-y-2 border-t border-border/60 pt-4">
        <Label className="text-xs font-semibold text-foreground flex items-center gap-1">
          <span>Backup Frequency & Auto-Trigger *</span>
        </Label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {BACKUP_FREQUENCY_OPTIONS.map((freq) => (
            <Button
              type="button"
              variant={values.backupFrequency === freq.id ? "secondary" : "outline"}
              size="sm"
              key={freq.id}
              onClick={() => setFieldValue("backupFrequency", freq.id)}
              className={`h-9 px-2.5 text-xs font-medium justify-center ${
                values.backupFrequency === freq.id ? "bg-primary/10 text-primary border-primary font-bold shadow-xs" : "text-muted-foreground"
              }`}
            >
              {freq.label}
            </Button>
          ))}
        </div>

        {values.backupFrequency === "DAILY" && (
          <div className="flex items-center gap-3 pt-1">
            <span className="text-[11px] text-muted-foreground">Daily Scheduled Time:</span>
            <Input
              type="time"
              value={values.backupTime}
              onChange={(e) => setFieldValue("backupTime", e.target.value)}
              className="h-7 w-32 font-mono"
            />
          </div>
        )}
      </div>

      {/* 3. Retention & Snapshot Scope */}
      <div className="space-y-3 border-t border-border/60 pt-4">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-semibold text-foreground">Retention & Data Scope</Label>
          <div className="flex items-center gap-1.5">
            {BACKUP_RETENTION_PRESETS.map((days) => (
              <Button
                key={days}
                type="button"
                variant={values.backupRetentionDays === days ? "default" : "outline"}
                size="sm"
                onClick={() => setFieldValue("backupRetentionDays", days)}
                className={`h-6 px-2 text-[10px] rounded-sm ${values.backupRetentionDays === days ? "font-bold" : "text-muted-foreground"}`}
              >
                Keep {days} Days
              </Button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <Button
            type="button"
            variant="outline"
            onClick={() => setFieldValue("backupIncludeLedgers", !values.backupIncludeLedgers)}
            className={`h-auto p-2.5 rounded-md text-left flex items-center justify-between ${
              values.backupIncludeLedgers ? "bg-primary/5 border-primary/40 text-foreground" : "opacity-70"
            }`}
          >
            <span>Customer Khata (Udhaar) Ledgers</span>
            <GoogleIcon
              name={values.backupIncludeLedgers ? "check_circle" : "cancel"}
              className={values.backupIncludeLedgers ? "text-primary" : "text-muted-foreground"}
            />
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => setFieldValue("backupIncludeSalesHistory", !values.backupIncludeSalesHistory)}
            className={`h-auto p-2.5 rounded-md text-left flex items-center justify-between ${
              values.backupIncludeSalesHistory ? "bg-primary/5 border-primary/40 text-foreground" : "opacity-70"
            }`}
          >
            <span>Past Invoices & Receipts</span>
            <GoogleIcon
              name={values.backupIncludeSalesHistory ? "check_circle" : "cancel"}
              className={values.backupIncludeSalesHistory ? "text-primary" : "text-muted-foreground"}
            />
          </Button>
        </div>
      </div>
    </div>
  );
}
