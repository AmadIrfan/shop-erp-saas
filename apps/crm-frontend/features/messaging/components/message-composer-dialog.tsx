"use client";

import React from "react";
import { FullScreenDialog } from "@/components/ui/full-screen-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { LabeledField } from "@/components/ui/labeled-field";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { PhoneInput } from "@/components/ui/phone-input";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { showToast } from "@/lib/toast";
import { sendEmailMessageAction, sendSmsMessageAction, sendWhatsappMessageAction } from "../actions";

export type MessageChannel = "WHATSAPP" | "SMS" | "EMAIL";
type TemplateKey = "INVOICE" | "READY" | "THANKS" | "CUSTOM";

const CHANNEL_OPTIONS = [
  { value: "WHATSAPP" as const, label: "WhatsApp", description: "Baileys instant message", icon: "chat" },
  { value: "SMS" as const, label: "SMS", description: "Gateway or device SMS", icon: "sms" },
  { value: "EMAIL" as const, label: "Email", description: "Nodemailer SMTP", icon: "mail" },
];

const TEMPLATE_OPTIONS = [
  { value: "INVOICE" as const, label: "Invoice Summary", icon: "receipt_long" },
  { value: "READY" as const, label: "Order Ready", icon: "local_shipping" },
  { value: "THANKS" as const, label: "Thank You", icon: "favorite" },
  { value: "CUSTOM" as const, label: "Custom Text", icon: "edit_note" },
];

export interface MessageComposerDialogProps {
  isOpen: boolean;
  initialChannel: MessageChannel;
  customerId?: string;
  orderId?: string;
  customerName: string;
  phone?: string | null;
  whatsappNumber?: string | null;
  email?: string | null;
  defaultCountryCode?: string | null;
  storeName?: string | null;
  invoiceNumber?: string;
  invoiceSummary?: string;
  onClose: () => void;
}

function buildTemplateBody(key: TemplateKey, props: MessageComposerDialogProps): string {
  const store = props.storeName || "Our Store";
  const name = props.customerName || "Customer";
  if (key === "INVOICE" && props.invoiceSummary) return props.invoiceSummary;
  if (key === "READY") {
    return `Hello ${name}, your order${props.invoiceNumber ? ` #${props.invoiceNumber}` : ""} from ${store} is packed and ready for pickup/delivery!`;
  }
  if (key === "THANKS") {
    return `Hello ${name}, thank you for shopping with ${store}! Please let us know if you need any assistance.`;
  }
  return props.invoiceSummary || `Hello ${name}, `;
}

export function MessageComposerDialog(props: MessageComposerDialogProps) {
  const defaultTemplate: TemplateKey = props.invoiceSummary ? "INVOICE" : "THANKS";
  const [state, setState] = React.useState<{
    channel: MessageChannel;
    template: TemplateKey;
    recipientPhone: string;
    recipientEmail: string;
    subject: string;
    message: string;
    isSending: boolean;
  }>({
    channel: props.initialChannel,
    template: defaultTemplate,
    recipientPhone: props.whatsappNumber || props.phone || "",
    recipientEmail: props.email || "",
    subject: props.invoiceNumber ? `Invoice #${props.invoiceNumber} - ${props.storeName || "Store"}` : `Message from ${props.storeName || "Store"}`,
    message: buildTemplateBody(defaultTemplate, props),
    isSending: false,
  });

  React.useEffect(() => {
    if (!props.isOpen) return;
    const tpl: TemplateKey = props.invoiceSummary ? "INVOICE" : "THANKS";
    setState({
      channel: props.initialChannel,
      template: tpl,
      recipientPhone: props.initialChannel === "WHATSAPP" ? (props.whatsappNumber || props.phone || "") : (props.phone || props.whatsappNumber || ""),
      recipientEmail: props.email || "",
      subject: props.invoiceNumber ? `Invoice #${props.invoiceNumber} - ${props.storeName || "Store"}` : `Message from ${props.storeName || "Store"}`,
      message: buildTemplateBody(tpl, props),
      isSending: false,
    });
  }, [props.isOpen, props.initialChannel, props.phone, props.whatsappNumber, props.email, props.invoiceNumber, props.invoiceSummary, props.storeName]);

  const handleSend = async () => {
    if (!state.message.trim()) { showToast.error("Message cannot be empty."); return; }
    setState((p) => ({ ...p, isSending: true }));

    if (state.channel === "WHATSAPP") {
      if (!state.recipientPhone.trim()) { showToast.error("Recipient WhatsApp number is required."); setState((p) => ({ ...p, isSending: false })); return; }
      const res = await apiClient.execute(() => sendWhatsappMessageAction(state.recipientPhone, state.message, { customerId: props.customerId, orderId: props.orderId }), {
        loadingMessage: "Sending via WhatsApp...", successMessage: "WhatsApp message sent",
      });
      setState((p) => ({ ...p, isSending: false }));
      if (res.success) props.onClose();
      return;
    }

    if (state.channel === "EMAIL") {
      if (!state.recipientEmail.trim()) { showToast.error("Recipient email is required."); setState((p) => ({ ...p, isSending: false })); return; }
      const res = await apiClient.execute(() => sendEmailMessageAction(state.recipientEmail, state.subject, state.message, { customerId: props.customerId, orderId: props.orderId }), {
        loadingMessage: "Sending email...", successMessage: "Email sent",
      });
      setState((p) => ({ ...p, isSending: false }));
      if (res.success) props.onClose();
      return;
    }

    if (!state.recipientPhone.trim()) { showToast.error("Recipient phone number is required."); setState((p) => ({ ...p, isSending: false })); return; }
    const res = await apiClient.execute(() => sendSmsMessageAction(state.recipientPhone, state.message, { customerId: props.customerId, orderId: props.orderId }), {
      loadingMessage: "Sending SMS...", successMessage: "SMS processed",
    });
    setState((p) => ({ ...p, isSending: false }));
    if (res.success) {
      if (res.data && !res.data.sentViaGateway && res.data.fallbackSmsUri) window.location.href = res.data.fallbackSmsUri;
      props.onClose();
    }
  };

  return (
    <FullScreenDialog
      isOpen={props.isOpen}
      onClose={props.onClose}
      title={`Send Message to ${props.customerName}`}
      description="Choose a channel, apply a pre-built template, or customize your message before sending."
      icon="send"
      footer={
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={props.onClose}>Cancel</Button>
          <Button type="button" size="sm" disabled={state.isSending} onClick={() => void handleSend()}>
            <GoogleIcon name="send" className="text-sm" />
            <span>{state.isSending ? "Sending..." : `Send via ${state.channel}`}</span>
          </Button>
        </div>
      }
    >
      <div className="max-w-2xl mx-auto space-y-4">
        <OptionButtonGroup label="Delivery Channel" required value={state.channel} options={CHANNEL_OPTIONS} columns={3} onChange={(c) => setState((p) => ({ ...p, channel: c }))} />

        <OptionButtonGroup label="Pre-Ready Templates" value={state.template} options={TEMPLATE_OPTIONS} columns={4} onChange={(t) => setState((p) => ({ ...p, template: t, message: t === "CUSTOM" ? p.message : buildTemplateBody(t, props) }))} />

        {state.channel === "EMAIL" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LabeledField label="Recipient Email" required>
              <Input value={state.recipientEmail} onChange={(e) => setState((p) => ({ ...p, recipientEmail: e.target.value }))} placeholder="customer@example.com" className="h-9 text-xs" />
            </LabeledField>
            <LabeledField label="Email Subject" required>
              <Input value={state.subject} onChange={(e) => setState((p) => ({ ...p, subject: e.target.value }))} className="h-9 text-xs" />
            </LabeledField>
          </div>
        ) : (
          <PhoneInput
            label={state.channel === "WHATSAPP" ? "WhatsApp Number" : "SMS Phone Number"}
            required
            defaultCountry={props.defaultCountryCode || "PK"}
            value={state.recipientPhone}
            onChange={(v) => setState((p) => ({ ...p, recipientPhone: v }))}
          />
        )}

        <LabeledField label="Message Body" required>
          <Textarea rows={7} value={state.message} onChange={(e) => setState((p) => ({ ...p, message: e.target.value, template: "CUSTOM" }))} className="text-xs font-sans" />
        </LabeledField>
      </div>
    </FullScreenDialog>
  );
}
