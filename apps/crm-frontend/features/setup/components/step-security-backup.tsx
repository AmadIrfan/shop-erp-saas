"use client";

import * as React from "react";
import { FormikInput } from "@/components/ui/formik-field";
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

export function StepSecurityBackup({ values, setFieldValue }: SetupStepProps) {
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
    <div className="space-y-6">
      {/* 1. Master Admin / Owner Account */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 border-b border-border/60 pb-2">
          <GoogleIcon name="shield_person" className="text-primary text-base" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Master Administrator & Cashier PIN *
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <FormikInput
            name="ownerName"
            label="Owner / Cashier Full Name *"
            placeholder="e.g. Tariq Mahmood"
          />
          <FormikInput
            name="ownerEmail"
            type="email"
            label="Master Login Email *"
            placeholder="owner@pos.pk"
          />
          <FormikInput
            name="ownerPassword"
            type="password"
            label="Master Login Password *"
            placeholder="••••••••"
            autoComplete="new-password"
          />
          <FormikInput
            name="ownerPin"
            label="Cashier Quick PIN (4-6 Digits) *"
            placeholder="1234"
          />
        </div>
      </div>

      {/* 2. Automated Backup & Storage Folder */}
      <div className="space-y-3 border-t border-border/60 pt-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-2">
          <GoogleIcon name="cloud_sync" className="text-primary text-base" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Automated Backup & Local Folder *
          </h3>
        </div>

        {/* Destination Type */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {BACKUP_DESTINATION_OPTIONS.map((dest) => (
            <Button
              type="button"
              variant={values.backupDestination === dest.id ? "secondary" : "outline"}
              key={dest.id}
              onClick={() => setFieldValue("backupDestination", dest.id)}
              className={`h-auto p-2.5 rounded-md border text-left flex flex-col items-start whitespace-normal select-none ${
                values.backupDestination === dest.id
                  ? "bg-primary/10 border-primary ring-1 ring-primary shadow-xs"
                  : "bg-card border-border hover:bg-accent/40"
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

        {/* Target Folder Path with PC Picker */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground flex items-center justify-between">
            <span>Target Backup Folder Path *</span>
            <span className="text-[10px] text-muted-foreground">Select local folder from PC</span>
          </Label>
          <div className="flex items-center gap-2">
            <Input
              type="text"
              value={values.destinationPath}
              onChange={(e) => setFieldValue("destinationPath", e.target.value)}
              placeholder="e.g. D:\ShopPOS_Backups or C:\Backups"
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

        {/* Frequency & Retention */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground block">Backup Frequency</Label>
            <div className="grid grid-cols-2 gap-1.5">
              {BACKUP_FREQUENCY_OPTIONS.slice(0, 2).map((freq) => (
                <Button
                  key={freq.id}
                  type="button"
                  variant={values.backupFrequency === freq.id ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setFieldValue("backupFrequency", freq.id)}
                  className={`text-xs h-9 justify-center ${values.backupFrequency === freq.id ? "bg-primary/10 text-primary border-primary font-semibold" : ""}`}
                >
                  {freq.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground block">Keep Snapshots (Days)</Label>
            <div className="grid grid-cols-3 gap-1.5">
              {BACKUP_RETENTION_PRESETS.map((days) => (
                <Button
                  key={days}
                  type="button"
                  variant={values.backupRetentionDays === days ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setFieldValue("backupRetentionDays", days)}
                  className={`text-xs h-9 justify-center font-mono ${values.backupRetentionDays === days ? "bg-primary/10 text-primary border-primary font-semibold" : ""}`}
                >
                  {days} Days
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

