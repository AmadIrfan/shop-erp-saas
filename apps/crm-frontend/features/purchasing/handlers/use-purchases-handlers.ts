"use client";

import type React from "react";
import { apiClient } from "@/lib/api-client";
import {
  cancelPurchaseOrderAction,
  createPurchaseOrderAction,
  fetchPurchaseOrdersAction,
  receivePurchaseOrderAction,
} from "../actions";
import type { PoDraftItem, PurchasesViewState } from "../types";

export function usePurchasesHandlers(
  state: PurchasesViewState,
  setState: React.Dispatch<React.SetStateAction<PurchasesViewState>>
) {
  const reload = async () => {
    const res = await fetchPurchaseOrdersAction();
    if (res.success && res.data) {
      setState((p) => ({ ...p, orders: res.data! }));
    }
  };

  const handleCreatePo = async (payload: {
    supplierId: string;
    storeLocationId: string;
    notes?: string;
    items: PoDraftItem[];
  }) => {
    const res = await apiClient.execute(
      () => createPurchaseOrderAction(payload),
      { loadingMessage: "Creating PO...", successMessage: "Purchase Order created" }
    );
    if (res.success) {
      setState((p) => ({ ...p, isCreateOpen: false }));
      await reload();
    }
  };

  const handleReceivePo = async (
    poId: string,
    items: Array<{ poItemId: string; receiveQty: number }>,
    updateCostPrice: boolean
  ) => {
    const res = await apiClient.execute(
      () => receivePurchaseOrderAction(poId, items, updateCostPrice),
      { loadingMessage: "Receiving stock...", successMessage: "Stock received & supplier payable updated" }
    );
    if (res.success) {
      setState((p) => ({ ...p, receiveTarget: null }));
      await reload();
    }
  };

  const handleConfirmCancelPo = async () => {
    if (!state.cancelTarget) return;
    const res = await apiClient.execute(
      () => cancelPurchaseOrderAction(state.cancelTarget!.id),
      { loadingMessage: "Cancelling PO...", successMessage: "Purchase Order cancelled" }
    );
    if (res.success) {
      setState((p) => ({ ...p, cancelTarget: null, detailOrder: null }));
      await reload();
    }
  };

  return { reload, handleCreatePo, handleReceivePo, handleConfirmCancelPo };
}
