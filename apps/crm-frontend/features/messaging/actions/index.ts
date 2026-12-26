"use server";

import { revalidatePath } from "next/cache";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";

export interface WhatsappStatusPayload {
  status: "DISCONNECTED" | "CONNECTING" | "QR_READY" | "CONNECTED";
  qrDataUrl: string | null;
  connectedNumber: string | null;
  connectedName?: string | null;
  jid?: string | null;
  connectedAt?: string | null;
  lastError?: string | null;
}

export async function fetchWhatsappStatusAction(): Promise<ServerActionResult<WhatsappStatusPayload>> {
  try {
    const res = await apiClient.graphql<{ whatsappStatus: WhatsappStatusPayload }>(
      `query WhatsappStatus { whatsappStatus }`,
      undefined,
      { silent: true }
    );
    if (!res.success || !res.data?.whatsappStatus) {
      return { success: false, error: !res.success ? res.error : "Failed to load WhatsApp status" };
    }
    return { success: true, data: res.data.whatsappStatus };
  } catch (error) {
    return handleServerError(error, "Failed to load WhatsApp status");
  }
}

export async function connectWhatsappAction(): Promise<ServerActionResult<WhatsappStatusPayload>> {
  try {
    const res = await apiClient.graphql<{ connectWhatsapp: WhatsappStatusPayload }>(
      `mutation ConnectWhatsapp { connectWhatsapp }`,
      undefined,
      { silent: true }
    );
    if (!res.success || !res.data?.connectWhatsapp) {
      return { success: false, error: !res.success ? res.error : "Failed to start WhatsApp" };
    }
    return { success: true, data: res.data.connectWhatsapp };
  } catch (error) {
    return handleServerError(error, "Failed to start WhatsApp");
  }
}

export async function disconnectWhatsappAction(): Promise<ServerActionResult<WhatsappStatusPayload>> {
  try {
    const res = await apiClient.graphql<{ disconnectWhatsapp: WhatsappStatusPayload }>(
      `mutation DisconnectWhatsapp { disconnectWhatsapp }`,
      undefined,
      { silent: true }
    );
    if (!res.success || !res.data?.disconnectWhatsapp) {
      return { success: false, error: !res.success ? res.error : "Failed to disconnect WhatsApp" };
    }
    return { success: true, data: res.data.disconnectWhatsapp };
  } catch (error) {
    return handleServerError(error, "Failed to disconnect WhatsApp");
  }
}

export async function sendWhatsappMessageAction(
  phone: string,
  message: string,
  meta?: {
    customerId?: string;
    orderId?: string;
    attachInvoicePdf?: boolean;
    attachStatementPdf?: boolean;
    statementFilters?: Record<string, unknown>;
  }
): Promise<ServerActionResult<{ success: boolean }>> {
  try {
    const res = await apiClient.graphql<{ sendWhatsappMessage: { success: boolean } }>(
      `mutation SendWhatsappMessage($phone: String!, $message: String!, $customerId: String, $orderId: String, $attachInvoicePdf: Boolean, $attachStatementPdf: Boolean, $statementFilters: JSON) {
        sendWhatsappMessage(phone: $phone, message: $message, customerId: $customerId, orderId: $orderId, attachInvoicePdf: $attachInvoicePdf, attachStatementPdf: $attachStatementPdf, statementFilters: $statementFilters)
      }`,
      {
        phone,
        message,
        customerId: meta?.customerId,
        orderId: meta?.orderId,
        attachInvoicePdf: meta?.attachInvoicePdf,
        attachStatementPdf: meta?.attachStatementPdf,
        statementFilters: meta?.statementFilters,
      },
      { silent: true }
    );
    if (!res.success) return { success: false, error: res.error };
    return { success: true, data: res.data?.sendWhatsappMessage || { success: true } };
  } catch (error) {
    return handleServerError(error, "Failed to send WhatsApp message");
  }
}

export async function sendEmailMessageAction(
  to: string,
  subject: string,
  message: string,
  meta?: { customerId?: string; orderId?: string; attachInvoicePdf?: boolean }
): Promise<ServerActionResult<{ success: boolean }>> {
  try {
    const res = await apiClient.graphql<{ sendEmailMessage: { success: boolean } }>(
      `mutation SendEmailMessage($to: String!, $subject: String!, $message: String!, $customerId: String, $orderId: String, $attachInvoicePdf: Boolean) {
        sendEmailMessage(to: $to, subject: $subject, message: $message, customerId: $customerId, orderId: $orderId, attachInvoicePdf: $attachInvoicePdf)
      }`,
      { to, subject, message, customerId: meta?.customerId, orderId: meta?.orderId, attachInvoicePdf: meta?.attachInvoicePdf },
      { silent: true }
    );
    if (!res.success) return { success: false, error: res.error };
    return { success: true, data: res.data?.sendEmailMessage || { success: true } };
  } catch (error) {
    return handleServerError(error, "Failed to send email");
  }
}

export async function sendSmsMessageAction(
  phone: string,
  message: string,
  meta?: { customerId?: string; orderId?: string }
): Promise<ServerActionResult<{ sentViaGateway: boolean; fallbackSmsUri?: string }>> {
  try {
    const res = await apiClient.graphql<{ sendSmsMessage: { sentViaGateway: boolean; fallbackSmsUri?: string } }>(
      `mutation SendSmsMessage($phone: String!, $message: String!, $customerId: String, $orderId: String) { sendSmsMessage(phone: $phone, message: $message, customerId: $customerId, orderId: $orderId) }`,
      { phone, message, customerId: meta?.customerId, orderId: meta?.orderId },
      { silent: true }
    );
    if (!res.success || !res.data?.sendSmsMessage) {
      return { success: false, error: !res.success ? res.error : "Failed to send SMS" };
    }
    return { success: true, data: res.data.sendSmsMessage };
  } catch (error) {
    return handleServerError(error, "Failed to send SMS");
  }
}

export async function updateMessagingSettingsAction(input: {
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpFrom?: string;
  smsGatewayUrl?: string;
}): Promise<ServerActionResult<Record<string, unknown>>> {
  try {
    const res = await apiClient.graphql<{ updateMessagingSettings: Record<string, unknown> }>(
      `mutation UpdateMessagingSettings($input: JSON!) { updateMessagingSettings(input: $input) }`,
      { input },
      { silent: true }
    );
    if (!res.success) return { success: false, error: res.error };
    revalidatePath("/settings");
    return { success: true, data: res.data?.updateMessagingSettings || {} };
  } catch (error) {
    return handleServerError(error, "Failed to update messaging settings");
  }
}
