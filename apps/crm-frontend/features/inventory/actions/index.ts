"use server";

import { apiClient, type ApiResponse } from "@/lib/api-client";
import type { LowStockReportPayload } from "../types";

export async function fetchLowStockReportAction(params?: {
  locationId?: string;
  includeZeroOnly?: boolean;
}): Promise<ApiResponse<LowStockReportPayload>> {
  const res = await apiClient.graphql<{ lowStockReport: LowStockReportPayload }>(
    `query LowStockReport($locationId: String, $includeZeroOnly: Boolean) {
      lowStockReport(locationId: $locationId, includeZeroOnly: $includeZeroOnly) {
        locations
        products
        summary
      }
    }`,
    {
      locationId: params?.locationId || undefined,
      includeZeroOnly: params?.includeZeroOnly ?? false,
    }
  );
  if (!res.success || !res.data?.lowStockReport) {
    return { success: false, error: res.success ? "Failed to load low stock report" : res.error };
  }
  return { success: true, data: res.data.lowStockReport };
}

export async function restockProductAction(input: {
  productId: string;
  locationId: string;
  quantity: number;
  reason: string;
  notes?: string;
  performedBy: { id?: string; name: string; email?: string };
}): Promise<ApiResponse<{ newTotalStock?: number }>> {
  const res = await apiClient.graphql<{ restockProduct: { success: boolean; newTotalStock?: number } }>(
    `mutation RestockProduct($input: RestockProductInput!) {
      restockProduct(input: $input) {
        success
        newTotalStock
      }
    }`,
    { input }
  );
  if (!res.success || !res.data?.restockProduct?.success) {
    return { success: false, error: res.success ? "Restock failed" : res.error };
  }
  return { success: true, data: { newTotalStock: res.data.restockProduct.newTotalStock } };
}

export async function transferWarehouseStockAction(input: {
  productId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  reason: string;
  performedBy: { id?: string; name: string; email?: string };
}): Promise<ApiResponse<void>> {
  const res = await apiClient.graphql<{ transferStock: { success: boolean; error?: string } }>(
    `mutation TransferStock($input: TransferStockInput!) {
      transferStock(input: $input) {
        success
        error
      }
    }`,
    { input }
  );
  if (!res.success || !res.data?.transferStock?.success) {
    return {
      success: false,
      error: res.success ? (res.data?.transferStock?.error || "Transfer failed") : res.error,
    };
  }
  return { success: true };
}
