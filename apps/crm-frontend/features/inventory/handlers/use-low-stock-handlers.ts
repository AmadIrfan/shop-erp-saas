"use client";

import type React from "react";
import { apiClient } from "@/lib/api-client";
import {
  fetchLowStockReportAction,
  restockProductAction,
  transferWarehouseStockAction,
} from "../actions";
import type {
  LowStockPageState,
  LowStockProductItem,
  RestockFormValues,
  TransferStockFormValues,
} from "../types";

export function useLowStockHandlers(
  setState: React.Dispatch<React.SetStateAction<LowStockPageState>>,
  performedBy: { id?: string; name: string; email?: string }
) {
  const reloadReport = async (locationId?: string) => {
    setState((p) => ({ ...p, isLoading: true }));
    const res = await fetchLowStockReportAction({ locationId: locationId || undefined });
    setState((p) => ({
      ...p,
      isLoading: false,
      report: res.success && res.data ? res.data : p.report,
    }));
  };

  const handleOpenRestock = (product: LowStockProductItem) =>
    setState((p) => ({ ...p, restockProduct: product }));

  const handleCloseRestock = () =>
    setState((p) => ({ ...p, restockProduct: null }));

  const handleOpenTransfer = (product: LowStockProductItem) =>
    setState((p) => ({ ...p, transferProduct: product }));

  const handleCloseTransfer = () =>
    setState((p) => ({ ...p, transferProduct: null }));

  const handleSubmitRestock = async (
    product: LowStockProductItem,
    values: RestockFormValues
  ) => {
    const res = await apiClient.execute(
      () =>
        restockProductAction({
          productId: product.id,
          locationId: values.locationId,
          quantity: Number(values.quantity),
          reason: values.reason,
          notes: values.notes || undefined,
          performedBy,
        }),
      {
        loadingMessage: `Restocking ${product.name}...`,
        successMessage: `Added ${values.quantity} ${product.unitSymbol} to inventory`,
        toastId: "low-stock-restock",
      }
    );
    if (res.success) {
      handleCloseRestock();
      await reloadReport();
    }
  };

  const handleSubmitTransfer = async (
    product: LowStockProductItem,
    values: TransferStockFormValues
  ) => {
    const res = await apiClient.execute(
      () =>
        transferWarehouseStockAction({
          productId: product.id,
          fromLocationId: values.fromLocationId,
          toLocationId: values.toLocationId,
          quantity: Number(values.quantity),
          reason: values.reason,
          performedBy,
        }),
      {
        loadingMessage: `Transferring ${product.name}...`,
        successMessage: `Transferred ${values.quantity} ${product.unitSymbol} successfully`,
        toastId: "low-stock-transfer",
      }
    );
    if (res.success) {
      handleCloseTransfer();
      await reloadReport();
    }
  };

  return {
    reloadReport,
    handleOpenRestock,
    handleCloseRestock,
    handleOpenTransfer,
    handleCloseTransfer,
    handleSubmitRestock,
    handleSubmitTransfer,
  };
}
