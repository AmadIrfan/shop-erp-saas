import type { MessageTemplateFormValues } from "../types";

export const MESSAGE_CHANNEL_OPTIONS = [
  { value: "WHATSAPP" as const, label: "WhatsApp", description: "Baileys + optional PDF", icon: "whatsapp" },
  { value: "SMS" as const, label: "SMS", description: "Gateway or device SMS", icon: "sms" },
  { value: "EMAIL" as const, label: "Email", description: "SMTP + optional PDF", icon: "mail" },
];

export const INITIAL_TEMPLATE_FORM: MessageTemplateFormValues = {
  name: "",
  category: "INVOICE",
  channel: "ALL",
  subject: "",
  body: "",
  isDefault: false,
};

export const TEMPLATE_CATEGORY_OPTIONS = [
  { value: "INVOICE", label: "Invoice Receipt" },
  { value: "REMINDER", label: "Pending Bill Reminder" },
  { value: "FULFILLMENT", label: "Order Ready / Delivery" },
  { value: "MARKETING", label: "Promotions" },
  { value: "CUSTOM", label: "General / Custom" },
];

export const TEMPLATE_CHANNEL_OPTIONS = [
  { value: "ALL", label: "All Channels (WhatsApp, SMS, Email)" },
  { value: "WHATSAPP", label: "WhatsApp Only" },
  { value: "EMAIL", label: "Email Only" },
  { value: "SMS", label: "SMS Only" },
];

export const TEMPLATE_VARIABLES = [
  { token: "{{customer_name}}", label: "Customer Name", sample: "Amad Irfan" },
  { token: "{{invoice_number}}", label: "Invoice #", sample: "2612020001" },
  { token: "{{total_amount}}", label: "Invoice Total", sample: "Rs 2,200.00" },
  { token: "{{payment_status}}", label: "Payment Status", sample: "PAID" },
  { token: "{{pending_balance}}", label: "Pending Balance", sample: "Rs 4,500.00" },
  { token: "{{store_name}}", label: "Store Name", sample: "THS" },
  { token: "{{store_phone}}", label: "Store Phone", sample: "+92 300 0000000" },
  { token: "{{date}}", label: "Today Date", sample: "Dec 05, 2026" },
];

export function renderTemplateVariables(text: string, vars: Record<string, string>): string {
  return text.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_, key: string) => vars[key] ?? `{{${key}}}`);
}
