"use client";

import React from "react";
import { FullScreenDialog } from "@/components/ui/full-screen-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { LabeledField } from "@/components/ui/labeled-field";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { CustomSelect } from "@/components/ui/custom-select";
import { PhoneInput } from "@/components/ui/phone-input";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { showToast } from "@/lib/toast";
import { sendEmailMessageAction, sendSmsMessageAction, sendWhatsappMessageAction } from "../actions";
import { fetchMessageTemplatesAction, saveMessageTemplateAction } from "../actions/template-actions";
import { canSendWhatsapp, useWhatsappConnection } from "../hooks/use-whatsapp-connection";
import { MESSAGE_CHANNEL_OPTIONS, renderTemplateVariables } from "../constants";
import type { MessageTemplateItem } from "../types";

export type MessageChannel = "WHATSAPP" | "SMS" | "EMAIL";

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
  storePhone?: string | null;
  invoiceNumber?: string;
  totalAmount?: string;
  paymentStatus?: string;
  pendingBalance?: string;
  invoiceSummary?: string;
  onClose: () => void;
}

export function MessageComposerDialog(props: MessageComposerDialogProps) {
  const { isWhatsappConnected } = useWhatsappConnection();
  const channelOptions = canSendWhatsapp(isWhatsappConnected, props.whatsappNumber)
    ? MESSAGE_CHANNEL_OPTIONS
    : MESSAGE_CHANNEL_OPTIONS.filter((o) => o.value !== "WHATSAPP");
  const [state, setState] = React.useState<{
    channel: MessageChannel;
    templates: MessageTemplateItem[];
    selectedTemplateId: string;
    recipientPhone: string;
    recipientEmail: string;
    subject: string;
    message: string;
    attachInvoicePdf: boolean;
    saveTemplateName: string;
    isSavingTemplate: boolean;
    isSending: boolean;
  }>({
    channel: props.initialChannel,
    templates: [],
    selectedTemplateId: "CUSTOM",
    recipientPhone: props.whatsappNumber || props.phone || "",
    recipientEmail: props.email || "",
    subject: props.invoiceNumber ? `Invoice #${props.invoiceNumber} from ${props.storeName || "Store"}` : `Message from ${props.storeName || "Store"}`,
    message: props.invoiceSummary || `Hello ${props.customerName || "Customer"}, `,
    attachInvoicePdf: Boolean(props.orderId),
    saveTemplateName: "",
    isSavingTemplate: false,
    isSending: false,
  });

  const tokenVars = React.useMemo<Record<string, string>>(
    () => ({
      customer_name: props.customerName || "Customer", invoice_number: props.invoiceNumber || "",
      total_amount: props.totalAmount || "", payment_status: props.paymentStatus || "",
      pending_balance: props.pendingBalance || "0.00", store_name: props.storeName || "Our Store",
      store_phone: props.storePhone || "", date: new Date().toLocaleDateString(),
    }),
    [props]
  );

  React.useEffect(() => {
    if (!props.isOpen) return;
    let active = true;
    void fetchMessageTemplatesAction().then((res) => {
      if (!active) return;
      const list = res.success && res.data ? res.data : [];
      const targetCat = props.invoiceNumber ? "INVOICE" : Number(props.pendingBalance) > 0 ? "REMINDER" : "CUSTOM";
      const matched = list.find((t) => t.category === targetCat && t.isDefault) || list.find((t) => t.isDefault);
      const useCustom = Boolean(props.invoiceSummary);
      setState((p) => ({
        ...p,
        channel: props.initialChannel, templates: list,
        selectedTemplateId: useCustom ? "CUSTOM" : matched?.id || "CUSTOM",
        recipientPhone: props.whatsappNumber || props.phone || "", recipientEmail: props.email || "",
        subject: useCustom ? p.subject : matched?.subject ? renderTemplateVariables(matched.subject, tokenVars) : p.subject,
        message: useCustom ? props.invoiceSummary || "" : matched ? renderTemplateVariables(matched.body, tokenVars) : `Hello ${props.customerName || "Customer"}, `,
        attachInvoicePdf: Boolean(props.orderId),
      }));
    });
    return () => { active = false; };
  }, [props.isOpen, props.initialChannel, props.whatsappNumber, props.phone, props.email, props.invoiceNumber, props.invoiceSummary, props.pendingBalance, props.orderId, props.customerName, tokenVars]);

  const templateOptions = React.useMemo(() => {
    const scoped = state.templates.filter((t) => t.channel === "ALL" || t.channel === state.channel);
    return [...scoped.map((t) => ({ value: t.id, label: `${t.name}${t.isDefault ? " (Default)" : ""}` })), { value: "CUSTOM", label: "Custom Text" }];
  }, [state.templates, state.channel]);

  const handleSelectTemplate = (tplId: string) => {
    const found = state.templates.find((t) => t.id === tplId);
    setState((p) => ({
      ...p,
      selectedTemplateId: tplId,
      subject: found?.subject ? renderTemplateVariables(found.subject, tokenVars) : p.subject,
      message: found ? renderTemplateVariables(found.body, tokenVars) : p.message,
    }));
  };

  const handleSaveAsTemplate = async () => {
    if (!state.saveTemplateName.trim() || !state.message.trim()) return;
    setState((p) => ({ ...p, isSavingTemplate: true }));
    const res = await apiClient.execute(
      () => saveMessageTemplateAction({ name: state.saveTemplateName.trim(), category: "CUSTOM", channel: state.channel, subject: state.subject, body: state.message, isDefault: false }),
      { loadingMessage: "Saving template...", successMessage: "Template saved to database", toastId: "composer-save-tpl" }
    );
    setState((p) => ({
      ...p,
      isSavingTemplate: false,
      saveTemplateName: "",
      templates: res.success && res.data ? [res.data, ...p.templates] : p.templates,
      selectedTemplateId: res.success && res.data ? res.data.id : p.selectedTemplateId,
    }));
  };

  const handleSend = async () => {
    if (!state.message.trim()) return;
    setState((p) => ({ ...p, isSending: true }));
    const meta = { customerId: props.customerId, orderId: props.orderId, attachInvoicePdf: state.attachInvoicePdf };
    if (state.channel === "WHATSAPP") {
      await apiClient.execute(() => sendWhatsappMessageAction(state.recipientPhone, state.message, meta), { loadingMessage: state.attachInvoicePdf && props.orderId ? "Generating PDF & sending via WhatsApp..." : "Sending WhatsApp message...", successMessage: "WhatsApp message sent", toastId: "msg-send" });
    } else if (state.channel === "EMAIL") {
      await apiClient.execute(() => sendEmailMessageAction(state.recipientEmail, state.subject, state.message, meta), { loadingMessage: "Sending email...", successMessage: "Email sent", toastId: "msg-send" });
    } else {
      const res = await apiClient.execute(() => sendSmsMessageAction(state.recipientPhone, state.message, meta), { loadingMessage: "Sending SMS...", successMessage: "SMS processed", toastId: "msg-send" });
      if (res.success && res.data && !res.data.sentViaGateway && res.data.fallbackSmsUri) {
        window.open(res.data.fallbackSmsUri, "_self");
        showToast.info("Opening device SMS app...");
      }
    }
    setState((p) => ({ ...p, isSending: false }));
    props.onClose();
  };

  return (
    <FullScreenDialog isOpen={props.isOpen} onClose={props.onClose} title={`Send Message — ${props.customerName}`} description="Use saved DB templates or custom text with optional Invoice PDF attachment." icon="send" footer={<div className="flex items-center justify-end gap-2"><Button type="button" variant="outline" size="sm" onClick={props.onClose}>Cancel</Button><Button type="button" size="sm" disabled={state.isSending || !state.message.trim()} onClick={() => void handleSend()}><GoogleIcon name="send" className="text-sm" /><span>{state.isSending ? "Sending..." : `Send via ${state.channel}`}</span></Button></div>}>
      <div className="max-w-2xl mx-auto space-y-3.5">
        <OptionButtonGroup label="Delivery Channel" value={state.channel} options={channelOptions} columns={channelOptions.length === 3 ? 3 : 2} onChange={(v) => setState((p) => ({ ...p, channel: v }))} />
        {state.channel === "EMAIL" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LabeledField label="Recipient Email" required><Input type="email" value={state.recipientEmail} onChange={(e) => setState((p) => ({ ...p, recipientEmail: e.target.value }))} className="h-9 text-xs" /></LabeledField>
            <LabeledField label="Subject" required><Input value={state.subject} onChange={(e) => setState((p) => ({ ...p, subject: e.target.value }))} className="h-9 text-xs" /></LabeledField>
          </div>
        ) : (
          <PhoneInput label="Recipient Phone / WhatsApp" required defaultCountry={props.defaultCountryCode || "PK"} value={state.recipientPhone} onChange={(v) => setState((p) => ({ ...p, recipientPhone: v }))} />
        )}
        <CustomSelect label="Message Template" value={state.selectedTemplateId} options={templateOptions} onChange={handleSelectTemplate} />
        {props.orderId && state.channel !== "SMS" && (
          <div className="flex items-center justify-between p-2.5 rounded-md border border-border bg-muted/20">
            <div className="flex items-center gap-2"><GoogleIcon name="description" className="text-base text-primary" /><div><p className="text-xs font-semibold">Attach Invoice PDF (Optional)</p><p className="text-[11px] text-muted-foreground">Auto-generates Invoice-{props.invoiceNumber || "PDF"}.pdf</p></div></div>
            <Button type="button" size="sm" variant={state.attachInvoicePdf ? "default" : "outline"} onClick={() => setState((p) => ({ ...p, attachInvoicePdf: !p.attachInvoicePdf }))}>{state.attachInvoicePdf ? "PDF Attached" : "Attach PDF"}</Button>
          </div>
        )}
        <LabeledField label="Message Content" required><Textarea rows={5} value={state.message} onChange={(e) => setState((p) => ({ ...p, message: e.target.value, selectedTemplateId: "CUSTOM" }))} className="text-xs" /></LabeledField>
        {state.selectedTemplateId === "CUSTOM" && state.message.trim() && (
          <div className="flex items-center gap-2 pt-1">
            <Input value={state.saveTemplateName} onChange={(e) => setState((p) => ({ ...p, saveTemplateName: e.target.value }))} placeholder="Save as new template name..." className="h-8 text-xs flex-1" />
            <Button type="button" variant="outline" size="sm" disabled={state.isSavingTemplate || !state.saveTemplateName.trim()} onClick={() => void handleSaveAsTemplate()}>Save Template</Button>
          </div>
        )}
      </div>
    </FullScreenDialog>
  );
}
