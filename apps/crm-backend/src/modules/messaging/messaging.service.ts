import { Injectable } from "@nestjs/common";
import * as nodemailer from "nodemailer";
import { and, desc, eq } from "drizzle-orm";
import { db, env, emailAccounts, logMessageDispatch, storeSettings, ensureDatabaseAndTablesExist, getMessageTemplates, saveMessageTemplate, deleteMessageTemplate } from "@/database";
import { RedisCacheService } from "@/common/redis-cache.service";

export interface UpdateMessagingSettingsInput {
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpFrom?: string;
  smsGatewayUrl?: string;
}

export interface SaveEmailAccountInput {
  id?: string;
  label: string;
  provider: "GOOGLE_SMTP" | "CUSTOM_SMTP" | "IMAP";
  emailAddress: string;
  smtpHost: string;
  smtpPort: number;
  imapHost?: string;
  imapPort?: number;
  envPasswordKey: string;
  isDefault?: boolean;
  isEnabled?: boolean;
}

export interface UpdatePrintDeviceInput {
  defaultPrintFormat: string;
  invoiceCodeType?: string;
  printCopies?: number;
  showStorePhone?: boolean;
  showTaxNumber?: boolean;
  showCashierName?: boolean;
  showInvoiceNotes?: boolean;
  autoPrintReceipt: boolean;
  receiptHeader?: string;
  receiptFooter?: string;
  barcodePrefix?: string;
  barcodeSuffix: string;
  thermalPrinterName?: string;
  thermalPaperWidth: string;
  a4PrinterName?: string;
}

@Injectable()
export class MessagingService {
  constructor(private readonly cache: RedisCacheService) {}

  async updateSettings(input: UpdateMessagingSettingsInput) {
    await ensureDatabaseAndTablesExist();
    const [updated] = await db
      .update(storeSettings)
      .set({
        smtpHost: input.smtpHost?.trim() || null, smtpPort: input.smtpPort ? Number(input.smtpPort) : 587,
        smtpUser: input.smtpUser?.trim() || null, smtpFrom: input.smtpFrom?.trim() || null,
        smsGatewayUrl: input.smsGatewayUrl?.trim() || null, updatedAt: new Date(),
      })
      .where(eq(storeSettings.isActive, true))
      .returning();
    return updated || null;
  }

  async updatePrintAndDevices(input: UpdatePrintDeviceInput) {
    await ensureDatabaseAndTablesExist();
    const [updated] = await db
      .update(storeSettings)
      .set({
        defaultPrintFormat: input.defaultPrintFormat,
        invoiceCodeType: input.invoiceCodeType || "QR_CODE",
        printCopies: input.printCopies ? Number(input.printCopies) : 1,
        showStorePhone: input.showStorePhone ?? true,
        showTaxNumber: input.showTaxNumber ?? true,
        showCashierName: input.showCashierName ?? true,
        showInvoiceNotes: input.showInvoiceNotes ?? true,
        autoPrintReceipt: input.autoPrintReceipt,
        receiptHeader: input.receiptHeader?.trim() || null,
        receiptFooter: input.receiptFooter?.trim() || null,
        barcodePrefix: input.barcodePrefix?.trim() || null,
        barcodeSuffix: input.barcodeSuffix || "ENTER",
        thermalPrinterName: input.thermalPrinterName?.trim() || null,
        thermalPaperWidth: input.thermalPaperWidth || "84mm",
        a4PrinterName: input.a4PrinterName?.trim() || null,
        updatedAt: new Date(),
      })
      .where(eq(storeSettings.isActive, true))
      .returning();
    await this.cache.invalidatePrefix("pos:");
    return updated || null;
  }

  async getEmailAccounts() {
    await ensureDatabaseAndTablesExist();
    return await db.select().from(emailAccounts).where(eq(emailAccounts.isActive, true)).orderBy(desc(emailAccounts.isDefault));
  }

  async saveEmailAccount(input: SaveEmailAccountInput) {
    await ensureDatabaseAndTablesExist();
    if (input.isDefault) {
      await db.update(emailAccounts).set({ isDefault: false }).where(eq(emailAccounts.isActive, true));
    }
    const payload = {
      label: input.label.trim(), provider: input.provider, emailAddress: input.emailAddress.trim(),
      smtpHost: input.smtpHost.trim(), smtpPort: Number(input.smtpPort) || 587,
      imapHost: input.imapHost?.trim() || null, imapPort: input.imapPort ? Number(input.imapPort) : 993,
      envPasswordKey: input.envPasswordKey.trim() || "SMTP_PASS",
      isDefault: Boolean(input.isDefault), isEnabled: input.isEnabled ?? true, updatedAt: new Date(),
    };
    if (input.id) {
      const [updated] = await db.update(emailAccounts).set(payload).where(eq(emailAccounts.id, input.id)).returning();
      return updated;
    }
    const [created] = await db.insert(emailAccounts).values(payload).returning();
    return created;
  }

  async deleteEmailAccount(id: string) {
    await ensureDatabaseAndTablesExist();
    const [deleted] = await db.update(emailAccounts).set({ isActive: false, updatedAt: new Date() }).where(eq(emailAccounts.id, id)).returning();
    return deleted || null;
  }

  async sendEmail(
    to: string,
    subject: string,
    text: string,
    accountId?: string,
    meta?: { customerId?: string; orderId?: string; attachment?: { buffer: Buffer; fileName: string } }
  ) {
    await ensureDatabaseAndTablesExist();
    const accounts = await db.select().from(emailAccounts).where(and(eq(emailAccounts.isActive, true), eq(emailAccounts.isEnabled, true)));
    const account = (accountId ? accounts.find((a) => a.id === accountId) : accounts.find((a) => a.isDefault)) || accounts[0];
    const [cfg] = await db.select().from(storeSettings).where(eq(storeSettings.isActive, true)).limit(1);

    const host = account?.smtpHost || cfg?.smtpHost || env.SMTP_HOST;
    const port = account?.smtpPort || cfg?.smtpPort || env.SMTP_PORT || 587;
    const user = account?.emailAddress || cfg?.smtpUser || env.SMTP_USER;
    const envKey = account?.envPasswordKey || "SMTP_PASS";
    const pass = process.env[envKey] || env.SMTP_PASS;
    const from = account ? `${account.label} <${account.emailAddress}>` : (cfg?.smtpFrom || env.SMTP_FROM || user);

    if (!host || !user || !pass) {
      await logMessageDispatch({ customerId: meta?.customerId, orderId: meta?.orderId, channel: "EMAIL", recipient: to, subject, messageBody: text, status: "FAILED", errorMessage: `Missing ${envKey}` });
      throw new Error(`SMTP config missing: set ${envKey} in apps/crm-backend/.env and configure an email account.`);
    }
    const transporter = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
    const attachments = meta?.attachment
      ? [{ filename: meta.attachment.fileName, content: meta.attachment.buffer, contentType: "application/pdf" }]
      : undefined;
    const info = await transporter.sendMail({ from, to, subject, text, attachments });
    await logMessageDispatch({ customerId: meta?.customerId, orderId: meta?.orderId, channel: "EMAIL", recipient: to, subject, messageBody: meta?.attachment ? `${text} [PDF: ${meta.attachment.fileName}]` : text, status: "SENT", externalId: info.messageId });
    return { success: true, messageId: info.messageId };
  }

  async sendSms(phone: string, message: string, meta?: { customerId?: string; orderId?: string }) {
    await ensureDatabaseAndTablesExist();
    const [cfg] = await db.select().from(storeSettings).where(eq(storeSettings.isActive, true)).limit(1);
    const gatewayUrl = cfg?.smsGatewayUrl || env.SMS_GATEWAY_URL;
    if (!gatewayUrl) {
      await logMessageDispatch({ customerId: meta?.customerId, orderId: meta?.orderId, channel: "SMS", recipient: phone, messageBody: message, status: "SENT", externalId: "OS_FALLBACK" });
      return { sentViaGateway: false, fallbackSmsUri: `sms:${encodeURIComponent(phone)}?body=${encodeURIComponent(message)}` };
    }
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (env.SMS_GATEWAY_API_KEY) headers.Authorization = `Bearer ${env.SMS_GATEWAY_API_KEY}`;
    const resp = await fetch(gatewayUrl, { method: "POST", headers, body: JSON.stringify({ to: phone, phone, message, text: message }) });
    if (!resp.ok) {
      await logMessageDispatch({ customerId: meta?.customerId, orderId: meta?.orderId, channel: "SMS", recipient: phone, messageBody: message, status: "FAILED", errorMessage: `HTTP ${resp.status}` });
      throw new Error(`SMS Gateway returned HTTP ${resp.status}`);
    }
    await logMessageDispatch({ customerId: meta?.customerId, orderId: meta?.orderId, channel: "SMS", recipient: phone, messageBody: message, status: "SENT" });
    return { sentViaGateway: true };
  }

  async getTemplates(channel?: string) {
    return await getMessageTemplates(channel);
  }

  async saveTemplate(input: Parameters<typeof saveMessageTemplate>[0]) {
    return await saveMessageTemplate(input);
  }

  async removeTemplate(id: string, performedBy?: { id?: string; name?: string; role?: string }) {
    return await deleteMessageTemplate(id, performedBy);
  }
}
