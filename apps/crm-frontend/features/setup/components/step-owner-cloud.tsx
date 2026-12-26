"use client";

import React from "react";
import { showToast } from "@/lib/toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LabeledField } from "@/components/ui/labeled-field";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import { connectSupabaseEmailAction } from "@/features/backups/actions";
import type { SetupFormValues } from "../types";

export interface StepOwnerCloudProps {
  values: SetupFormValues;
  setFieldValue: (field: string, value: unknown) => void;
}

export function StepOwnerCloud({ values, setFieldValue }: StepOwnerCloudProps) {
  const [ui, setUi] = React.useState<{ isConnecting: boolean; showVault: boolean; showCustomServer: boolean }>({
    isConnecting: false,
    showVault: Boolean(values.cloudVaultEnabled || values.cloudConnectedEmail),
    showCustomServer: false,
  });

  const handleConnectCloud = async () => {
    const email = (values.cloudEmail || values.ownerEmail || "").trim();
    const password = values.cloudPassword || values.ownerPassword || "";
    const url = (values.cloudSupabaseUrl || "").trim();
    const anonKey = (values.cloudSupabaseAnonKey || "").trim();
    if (!email || !password) {
      showToast.error("Enter your Email and Password first.");
      return;
    }
    setUi((p) => ({ ...p, isConnecting: true }));
    const res = await connectSupabaseEmailAction({
      supabaseUrl: url,
      supabaseAnonKey: anonKey,
      bucket: (values.cloudSupabaseBucket || "shop-backups").trim(),
      email,
      password,
      mode: values.cloudAuthMode || "SIGNIN",
    });
    setUi((p) => ({ ...p, isConnecting: false }));
    if (res.success) {
      setFieldValue("cloudConnectedEmail", email);
      setFieldValue("cloudVaultEnabled", true);
      showToast.success("Cloud Vault connected! Token saved for offline-first backup sync.");
    } else {
      showToast.error(res.error);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-border/60">
        <div>
          <h2 className="text-sm font-bold text-foreground">Owner Account &amp; Offline Login</h2>
          <p className="text-[11px] text-muted-foreground">Stored locally in PostgreSQL so login and POS PIN unlock always work without internet.</p>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono">Offline-First</Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <LabeledField label="Owner Full Name" required>
          <Input value={values.ownerName} onChange={(e) => setFieldValue("ownerName", e.target.value)} placeholder="Amad Irfan" className="h-9 text-xs" />
        </LabeledField>
        <LabeledField label="Owner Email (Local Login)" required>
          <Input type="email" value={values.ownerEmail} onChange={(e) => setFieldValue("ownerEmail", e.target.value)} placeholder="owner@shop.com" className="h-9 text-xs" />
        </LabeledField>
        <LabeledField label="Master Password" required>
          <Input type="password" value={values.ownerPassword} onChange={(e) => setFieldValue("ownerPassword", e.target.value)} placeholder="Min 6 characters" className="h-9 text-xs" />
        </LabeledField>
        <LabeledField label="POS Quick-Lock PIN (4–6 digits)" required>
          <Input value={values.ownerPin} maxLength={6} onChange={(e) => setFieldValue("ownerPin", e.target.value.replace(/\D/g, ""))} placeholder="1234" className="h-9 text-xs font-mono tracking-widest" />
        </LabeledField>
      </div>

      <div className="rounded-md border border-border bg-muted/20 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GoogleIcon name="cloud_sync" className="text-base text-primary" />
            <div>
              <p className="text-xs font-bold text-foreground">Cloud Backup Vault (Optional — Supabase)</p>
              <p className="text-[11px] text-muted-foreground">Save token now; backups run locally offline and auto-upload when online.</p>
            </div>
          </div>
          {values.cloudConnectedEmail ? (
            <Badge variant="default" className="text-[10px]">Connected: {values.cloudConnectedEmail}</Badge>
          ) : (
            <Button type="button" variant="outline" size="sm" onClick={() => setUi((p) => ({ ...p, showVault: !p.showVault }))}>
              {ui.showVault ? "Hide" : "Connect Cloud"}
            </Button>
          )}
        </div>

        {ui.showVault && !values.cloudConnectedEmail && (
          <div className="space-y-3 pt-2 border-t border-border/60">
            <OptionButtonGroup
              columns={2}
              value={values.cloudAuthMode || "SIGNIN"}
              onChange={(v) => setFieldValue("cloudAuthMode", v)}
              options={[
                { value: "SIGNIN", label: "Sign In", icon: "login" },
                { value: "SIGNUP", label: "Create Account", icon: "person_add" },
              ]}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <LabeledField label="Cloud Email">
                <Input type="email" value={values.cloudEmail ?? values.ownerEmail} onChange={(e) => setFieldValue("cloudEmail", e.target.value)} placeholder={values.ownerEmail || "owner@shop.com"} className="h-8 text-xs" />
              </LabeledField>
              <LabeledField label="Cloud Password">
                <Input type="password" value={values.cloudPassword ?? values.ownerPassword} onChange={(e) => setFieldValue("cloudPassword", e.target.value)} placeholder="Uses owner password if blank" className="h-8 text-xs" />
              </LabeledField>
            </div>
            {ui.showCustomServer && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <LabeledField label="Custom Supabase URL" optional>
                  <Input value={values.cloudSupabaseUrl || ""} onChange={(e) => setFieldValue("cloudSupabaseUrl", e.target.value)} placeholder="Uses server .env if blank" className="h-8 text-xs font-mono" />
                </LabeledField>
                <LabeledField label="Custom Supabase Anon Key" optional>
                  <Input type="password" value={values.cloudSupabaseAnonKey || ""} onChange={(e) => setFieldValue("cloudSupabaseAnonKey", e.target.value)} placeholder="Uses server .env if blank" className="h-8 text-xs font-mono" />
                </LabeledField>
              </div>
            )}
            <div className="flex items-center justify-between">
              <Button type="button" variant="ghost" size="sm" onClick={() => setUi((p) => ({ ...p, showCustomServer: !p.showCustomServer }))}>
                {ui.showCustomServer ? "Use Default Server Config" : "Custom Supabase Server"}
              </Button>
              <Button type="button" size="sm" disabled={ui.isConnecting} onClick={() => void handleConnectCloud()}>
                <GoogleIcon name="cloud_done" className="text-sm" />
                <span>{ui.isConnecting ? "Connecting..." : "Save Cloud Token"}</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
