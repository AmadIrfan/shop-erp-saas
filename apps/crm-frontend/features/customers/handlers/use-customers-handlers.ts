"use client";

import { useCallback, useEffect } from "react";
import { apiClient } from "@/lib/api-client";
import { sendEmailMessageAction, sendSmsMessageAction, sendWhatsappMessageAction } from "@/features/messaging/actions";
import { fetchCustomersDirectoryAction, softDeleteCustomerAction } from "../actions";
import type { CustomersPageState } from "../types";

export function useCustomersHandlers(
  state: CustomersPageState,
  setState: React.Dispatch<React.SetStateAction<CustomersPageState>>,
  onOpenNew: () => void
) {
  const reloadCustomers = useCallback(async (search = state.search, tier = state.filters.tier) => {
    setState((p) => ({ ...p, isLoading: true }));
    const res = await fetchCustomersDirectoryAction(search, tier || "ALL");
    setState((p) => ({ ...p, isLoading: false, customers: res.success && res.data ? res.data : p.customers }));
  }, [state.search, state.filters.tier, setState]);

  useEffect(() => {
    const timer = setTimeout(() => { void reloadCustomers(state.search, state.filters.tier); }, 300);
    return () => clearTimeout(timer);
  }, [state.search, state.filters.tier, reloadCustomers]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        onOpenNew();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onOpenNew]);

  const handleConfirmDelete = useCallback(async () => {
    if (!state.deleteTarget) return;
    const id = state.deleteTarget.id;
    const res = await apiClient.execute(() => softDeleteCustomerAction(id), {
      loadingMessage: "Disabling customer...", successMessage: "Customer disabled",
    });
    if (res.success) {
      setState((p) => ({ ...p, deleteTarget: null }));
      await reloadCustomers();
    }
  }, [state.deleteTarget, setState, reloadCustomers]);

  return { reloadCustomers, handleConfirmDelete };
}

export async function dispatchCustomerChannelMessage(
  channel: "whatsapp" | "sms" | "email",
  target: string,
  subject: string,
  message: string
) {
  if (!target) return;
  if (channel === "whatsapp") {
    await apiClient.execute(() => sendWhatsappMessageAction(target, message), {
      loadingMessage: "Sending WhatsApp...", successMessage: "WhatsApp message sent",
    });
    return;
  }
  if (channel === "email") {
    await apiClient.execute(() => sendEmailMessageAction(target, subject, message), {
      loadingMessage: "Sending email...", successMessage: "Email sent",
    });
    return;
  }
  const res = await apiClient.execute(() => sendSmsMessageAction(target, message), {
    loadingMessage: "Sending SMS...", successMessage: "SMS processed",
  });
  if (res.success && res.data && !res.data.sentViaGateway && res.data.fallbackSmsUri) {
    window.location.href = res.data.fallbackSmsUri;
  }
}
