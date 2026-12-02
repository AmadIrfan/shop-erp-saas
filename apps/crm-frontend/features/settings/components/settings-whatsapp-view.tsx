"use client";

import React, { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { formatLocalDateTime } from "@/lib/date-utils";
import {
  connectWhatsappAction,
  disconnectWhatsappAction,
  fetchWhatsappStatusAction,
  type WhatsappStatusPayload,
} from "@/features/messaging/actions";

export function SettingsWhatsappView() {
  const [state, setState] = React.useState<{ wa: WhatsappStatusPayload }>({
    wa: { status: "DISCONNECTED", qrDataUrl: null, connectedNumber: null },
  });

  const refreshWa = async () => {
    const res = await fetchWhatsappStatusAction();
    if (res.success && res.data) setState({ wa: res.data });
  };

  useEffect(() => {
    void refreshWa();
    const timer = setInterval(() => { void refreshWa(); }, 3500);
    return () => clearInterval(timer);
  }, []);

  const { wa } = state;

  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="chat" className="text-emerald-600 text-base" />
          WhatsApp Configuration (Baileys Node.js)
        </span>
        <Badge variant={wa.status === "CONNECTED" ? "secondary" : "outline"} className="font-mono text-[10px]">
          {wa.status}
        </Badge>
      </div>

      {wa.lastError && (
        <div className="p-2.5 rounded-md border border-destructive/40 bg-destructive/10 text-destructive text-xs flex items-center gap-2">
          <GoogleIcon name="error_outline" className="text-sm shrink-0" />
          <span>{wa.lastError}</span>
        </div>
      )}

      {wa.status === "CONNECTED" ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-md bg-emerald-500/10 border border-emerald-500/30">
              <p className="text-[10px] text-muted-foreground uppercase font-bold">Connected Number</p>
              <p className="font-mono font-bold text-sm text-foreground mt-0.5">{wa.connectedNumber || "—"}</p>
            </div>
            <div className="p-3 rounded-md bg-muted/30 border border-border/60">
              <p className="text-[10px] text-muted-foreground uppercase font-bold">Account Name</p>
              <p className="font-semibold text-sm text-foreground mt-0.5">{wa.connectedName || "WhatsApp Account"}</p>
            </div>
            <div className="p-3 rounded-md bg-muted/30 border border-border/60">
              <p className="text-[10px] text-muted-foreground uppercase font-bold">Session JID</p>
              <p className="font-mono text-xs text-foreground mt-0.5 truncate">{wa.jid || "—"}</p>
            </div>
            <div className="p-3 rounded-md bg-muted/30 border border-border/60">
              <p className="text-[10px] text-muted-foreground uppercase font-bold">Connected At</p>
              <p className="font-mono text-xs text-foreground mt-0.5">{formatLocalDateTime(wa.connectedAt)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="destructive" size="sm" onClick={() => void apiClient.execute(() => disconnectWhatsappAction(), { loadingMessage: "Disconnecting...", successMessage: "WhatsApp disconnected" }).then(() => refreshWa())}>
              Disconnect Session
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => void refreshWa()}>Refresh</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          {wa.qrDataUrl && (
            <img src={wa.qrDataUrl} alt="WhatsApp QR Code" className="w-44 h-44 border border-border rounded-md bg-white p-1.5" />
          )}
          <div className="space-y-2 text-xs max-w-md">
            <p className="text-muted-foreground">
              Click <strong>Connect / Show QR</strong> and scan the QR code from WhatsApp → Linked Devices on your phone.
            </p>
            <div className="flex items-center gap-2">
              <Button type="button" size="sm" onClick={() => void apiClient.execute(() => connectWhatsappAction(), { loadingMessage: "Starting WhatsApp...", successMessage: "Scan QR code to pair" }).then(() => refreshWa())}>
                <GoogleIcon name="qr_code_2" className="text-sm" /><span>Connect / Show QR</span>
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => void apiClient.execute(() => disconnectWhatsappAction(), { loadingMessage: "Resetting session...", successMessage: "Session cleared — click Connect / Show QR" }).then(() => refreshWa())}>
                Reset Session
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => void refreshWa()}>Refresh Status</Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
