"use client";

import type React from "react";
import { apiClient } from "@/lib/api-client";
import {
  disableSupplierAction,
  fetchSuppliersAction,
  recordSupplierPaymentAction,
  saveSupplierAction,
} from "../actions";
import type { SupplierFormValues, SuppliersViewState } from "../types";

export function useSuppliersHandlers(
  state: SuppliersViewState,
  setState: React.Dispatch<React.SetStateAction<SuppliersViewState>>
) {
  const reload = async () => {
    const res = await fetchSuppliersAction();
    if (res.success && res.data) {
      setState((p) => ({ ...p, suppliers: res.data! }));
    }
  };

  const handleSave = async (values: SupplierFormValues) => {
    const res = await apiClient.execute(
      () => saveSupplierAction({ id: state.editing?.id, ...values }),
      { loadingMessage: "Saving supplier...", successMessage: "Supplier saved" }
    );
    if (res.success) {
      setState((p) => ({ ...p, isFormOpen: false, editing: null }));
      await reload();
    }
  };

  const handlePay = async (payload: { amount: number; paymentMethod: string; notes?: string; purchaseOrderId?: string }) => {
    if (!state.payTarget) return;
    const res = await apiClient.execute(
      () =>
        recordSupplierPaymentAction(
          state.payTarget!.id,
          payload.amount,
          payload.paymentMethod,
          payload.notes,
          payload.purchaseOrderId || undefined
        ),
      { loadingMessage: "Recording payment...", successMessage: "Supplier payment recorded" }
    );
    if (res.success) {
      setState((p) => ({ ...p, payTarget: null }));
      await reload();
    }
  };

  const handleConfirmDisable = async () => {
    if (!state.disableTarget) return;
    const res = await apiClient.execute(
      () => disableSupplierAction(state.disableTarget!.id),
      { loadingMessage: "Disabling supplier...", successMessage: "Supplier disabled" }
    );
    if (res.success) {
      setState((p) => ({ ...p, disableTarget: null }));
      await reload();
    }
  };

  return { reload, handleSave, handlePay, handleConfirmDisable };
}
