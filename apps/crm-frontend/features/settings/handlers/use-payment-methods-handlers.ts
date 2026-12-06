"use client";

import type React from "react";
import { apiClient } from "@/lib/api-client";
import {
  fetchAllPaymentMethodsAction,
  savePaymentMethodAction,
  togglePaymentMethodAction,
} from "../actions/finance-config-actions";
import type {
  PaymentMethodConfigItem,
  PaymentMethodFormValues,
  PaymentMethodsState,
} from "../types/finance-config.types";

export function usePaymentMethodsHandlers(
  setState: React.Dispatch<React.SetStateAction<PaymentMethodsState>>
) {
  const reloadMethods = async () => {
    setState((p) => ({ ...p, isLoading: true }));
    const res = await fetchAllPaymentMethodsAction();
    setState((p) => ({
      ...p,
      isLoading: false,
      methods: res.success && res.data ? res.data : p.methods,
    }));
  };

  const handleOpenNew = () => setState((p) => ({ ...p, isDialogOpen: true, editingMethod: null }));
  const handleEdit = (method: PaymentMethodConfigItem) => setState((p) => ({ ...p, isDialogOpen: true, editingMethod: method }));
  const handleClose = () => setState((p) => ({ ...p, isDialogOpen: false, editingMethod: null }));

  const handleSave = async (values: PaymentMethodFormValues, id?: string) => {
    const res = await apiClient.execute(() => savePaymentMethodAction({ id, ...values }), {
      loadingMessage: id ? "Updating payment method..." : "Creating payment method...",
      successMessage: id ? "Payment method updated" : "Payment method created",
      toastId: "payment-method-save",
    });
    if (res.success) {
      handleClose();
      await reloadMethods();
    }
  };

  const handleToggle = async (method: PaymentMethodConfigItem) => {
    const res = await apiClient.execute(() => togglePaymentMethodAction(method.id, !method.isEnabled), {
      loadingMessage: `${method.isEnabled ? "Disabling" : "Enabling"} ${method.displayName}...`,
      successMessage: `${method.displayName} ${method.isEnabled ? "disabled" : "enabled"}`,
      toastId: "payment-method-toggle",
    });
    if (res.success) await reloadMethods();
  };

  return {
    reloadMethods,
    handleOpenNew,
    handleEdit,
    handleClose,
    handleSave,
    handleToggle,
  };
}
