"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LabeledField } from "@/components/ui/labeled-field";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { sendSmsMessageAction, updateMessagingSettingsAction } from "@/features/messaging/actions";

export function SettingsSmsView({ initialGatewayUrl }: { initialGatewayUrl?: string | null }) {
  const [state, setState] = React.useState<{ gatewayUrl: string; testPhone: string; isSaving: boolean }>({
    gatewayUrl: initialGatewayUrl || "", testPhone: "", isSaving: false,
  });

  const handleSave = async () => {
    setState((p) => ({ ...p, isSaving: true }));
    await apiClient.execute(() => updateMessagingSettingsAction({ smsGatewayUrl: state.gatewayUrl }), {
      loadingMessage: "Saving SMS gateway...", successMessage: "SMS gateway saved",
    });
    setState((p) => ({ ...p, isSaving: false }));
  };

  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-4">
      <div className="border-b border-border/60 pb-2.5">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="sms" className="text-primary text-base" />
          SMS Gateway Configuration
        </span>
      </div>

      <p className="text-[11px] text-muted-foreground">
        Secret <code className="font-mono">SMS_GATEWAY_API_KEY</code> is read strictly from <code className="font-mono">apps/crm-backend/.env</code>. Leave Gateway URL blank to use the device <code className="font-mono">sms:</code> composer fallback.
      </p>

      <div className="space-y-3 max-w-lg">
        <LabeledField label="SMS Gateway HTTP URL" optional description="Example: http://192.168.1.50:8082/send (Android SMS Gateway)">
          <Input value={state.gatewayUrl} onChange={(e) => setState((p) => ({ ...p, gatewayUrl: e.target.value }))} placeholder="http://192.168.1.50:8082/send" className="h-8 text-xs font-mono" />
        </LabeledField>

        <LabeledField label="Send Test SMS" optional>
          <div className="flex items-center gap-2">
            <Input value={state.testPhone} onChange={(e) => setState((p) => ({ ...p, testPhone: e.target.value }))} placeholder="03XX-XXXXXXX" className="h-8 text-xs font-mono" />
            <Button type="button" variant="outline" size="sm" disabled={!state.testPhone.trim()} onClick={async () => {
              const res = await apiClient.execute(() => sendSmsMessageAction(state.testPhone, "Test SMS from Store POS"), { loadingMessage: "Sending test SMS...", successMessage: "SMS dispatched" });
              if (res.success && res.data && !res.data.sentViaGateway && res.data.fallbackSmsUri) window.location.href = res.data.fallbackSmsUri;
            }}>Test</Button>
          </div>
        </LabeledField>
      </div>

      <div className="flex justify-end border-t border-border/60 pt-3">
        <Button type="button" size="sm" disabled={state.isSaving} onClick={() => void handleSave()}>
          <GoogleIcon name="save" className="text-sm" /><span>Save SMS Settings</span>
        </Button>
      </div>
    </Card>
  );
}
