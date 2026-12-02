"use client";

import { useCallback } from "react";
import { apiClient } from "@/lib/api-client";
import { voidPosOrderAction } from "@/features/pos/actions";
import { sendEmailMessageAction, sendSmsMessageAction, sendWhatsappMessageAction } from "@/features/messaging/actions";

export function useInvoiceDetailHandlers() {
  const handleSendWhatsapp = useCallback(async (phone: string, text: string) => {
    if (!phone) return;
    await apiClient.execute(() => sendWhatsappMessageAction(phone, text), {
      loadingMessage: "Sending via WhatsApp...", successMessage: "Invoice sent on WhatsApp",
    });
  }, []);

  const handleSendEmail = useCallback(async (email: string, subject: string, text: string) => {
    if (!email) return;
    await apiClient.execute(() => sendEmailMessageAction(email, subject, text), {
      loadingMessage: "Sending email...", successMessage: "Invoice emailed",
    });
  }, []);

  const handleSendSms = useCallback(async (phone: string, text: string) => {
    if (!phone) return;
    const res = await apiClient.execute(() => sendSmsMessageAction(phone, text), {
      loadingMessage: "Sending SMS...", successMessage: "SMS processed",
    });
    if (res.success && res.data && !res.data.sentViaGateway && res.data.fallbackSmsUri) {
      window.location.href = res.data.fallbackSmsUri;
    }
  }, []);

  const handleVoidOrder = useCallback(async (orderId: string, onDone: () => Promise<void>) => {
    const res = await apiClient.execute(() => voidPosOrderAction(orderId, "Voided from Orders"), {
      loadingMessage: "Voiding order...", successMessage: "Order voided and stock restored",
    });
    if (res.success) await onDone();
  }, []);

  return { handleSendWhatsapp, handleSendEmail, handleSendSms, handleVoidOrder };
}
