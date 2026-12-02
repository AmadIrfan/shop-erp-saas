"use client";

import React, { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LabeledField } from "@/components/ui/labeled-field";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import {
  connectWhatsappAction,
  disconnectWhatsappAction,
  fetchWhatsappStatusAction,
  updateMessagingSettingsAction,
  type WhatsappStatusPayload,
} from "@/features/messaging/actions";

export function SettingsMessagingCard() {
  const [state, setState] = React.useState<{
    wa: WhatsappStatusPayload;
    smtpHost: string;
    smtpPort: string;
    smtpUser: string;
    smtpFrom: string;
    smsGatewayUrl: string;
    isSaving: boolean;
  }>({
    wa: { status: "DISCONNECTED", qrDataUrl: null, connectedNumber: null },
    smtpHost: "", smtpPort: "587", smtpUser: "", smtpFrom: "", smsGatewayUrl: "", isSaving: false,
  });

  const refreshWa = async () => {
    const res = await fetchWhatsappStatusAction();
    if (res.success && res.data) setState((p) => ({ ...p, wa: res.data! }));
  };

  useEffect(() => {
    void refreshWa();
    const timer = setInterval(() => { void refreshWa(); }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleSaveConfig = async () => {
    setState((p) => ({ ...p, isSaving: true }));
    await apiClient.execute(
      () => updateMessagingSettingsAction({
        smtpHost: state.smtpHost, smtpPort: Number(state.smtpPort) || 587,
        smtpUser: state.smtpUser, smtpFrom: state.smtpFrom, smsGatewayUrl: state.smsGatewayUrl,
      }),
      { loadingMessage: "Saving messaging settings...", successMessage: "Email & SMS endpoints saved" }
    );
    setState((p) => ({ ...p, isSaving: false }));
  };

  return (
    <div className="space-y-3">
      <Card className="p-4 bg-card border-border rounded-md space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <GoogleIcon name="chat" className="text-emerald-600 text-base" />
            WhatsApp (Baileys Node.js)
          </span>
          <Badge variant={state.wa.status === "CONNECTED" ? "secondary" : "outline"} className="font-mono text-[10px]">
            {state.wa.status}{state.wa.connectedNumber ? ` (${state.wa.connectedNumber})` : ""}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {state.wa.qrDataUrl && (
            <img src={state.wa.qrDataUrl} alt="WhatsApp QR" className="w-36 h-36 border border-border rounded-md bg-white p-1" />
          )}
          <div className="space-y-2 text-xs">
            <p className="text-muted-foreground">Pair your store WhatsApp via QR code to send invoices directly from Orders &amp; Customers.</p>
            <div className="flex items-center gap-2">
              {state.wa.status !== "CONNECTED" ? (
                <Button type="button" size="sm" onClick={() => void apiClient.execute(() => connectWhatsappAction(), { loadingMessage: "Starting WhatsApp...", successMessage: "Scan QR code if shown" }).then(() => refreshWa())}>
                  <GoogleIcon name="qr_code_2" className="text-sm" /><span>Connect / Show QR</span>
                </Button>
              ) : (
                <Button type="button" variant="destructive" size="sm" onClick={() => void apiClient.execute(() => disconnectWhatsappAction(), { loadingMessage: "Disconnecting...", successMessage: "WhatsApp disconnected" }).then(() => refreshWa())}>
                  Disconnect WhatsApp
                </Button>
              )}
              <Button type="button" variant="outline" size="sm" onClick={() => void refreshWa()}>Refresh Status</Button>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-4 bg-card border-border rounded-md space-y-3">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <GoogleIcon name="mail" className="text-primary text-base" />
            Email (Nodemailer SMTP) &amp; SMS Gateway
          </span>
          <Button type="button" size="sm" disabled={state.isSaving} onClick={() => void handleSaveConfig()}>
            <GoogleIcon name="save" className="text-sm" /><span>Save Endpoints</span>
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Secrets (<code className="font-mono">SMTP_PASS</code>, <code className="font-mono">SMS_GATEWAY_API_KEY</code>) are read strictly from <code className="font-mono">apps/crm-backend/.env</code> and never stored in PostgreSQL.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <LabeledField label="SMTP Host" optional><Input value={state.smtpHost} onChange={(e) => setState((p) => ({ ...p, smtpHost: e.target.value }))} placeholder="smtp.gmail.com" className="h-8 text-xs" /></LabeledField>
          <LabeledField label="SMTP Port" optional><Input value={state.smtpPort} onChange={(e) => setState((p) => ({ ...p, smtpPort: e.target.value }))} placeholder="587" className="h-8 text-xs font-mono" /></LabeledField>
          <LabeledField label="SMTP Username" optional><Input value={state.smtpUser} onChange={(e) => setState((p) => ({ ...p, smtpUser: e.target.value }))} placeholder="store@gmail.com" className="h-8 text-xs" /></LabeledField>
          <LabeledField label="From Address" optional><Input value={state.smtpFrom} onChange={(e) => setState((p) => ({ ...p, smtpFrom: e.target.value }))} placeholder="Store POS <store@gmail.com>" className="h-8 text-xs" /></LabeledField>
          <LabeledField label="SMS Gateway HTTP URL" optional description="Local Android SMS Gateway or HTTP webhook; leave blank for OS sms: fallback.">
            <Input value={state.smsGatewayUrl} onChange={(e) => setState((p) => ({ ...p, smsGatewayUrl: e.target.value }))} placeholder="http://192.168.1.50:8082/send" className="h-8 text-xs font-mono" />
          </LabeledField>
        </div>
      </Card>
    </div>
  );
}
