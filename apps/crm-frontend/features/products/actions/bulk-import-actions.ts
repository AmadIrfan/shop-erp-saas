"use server";

import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import { getCurrentSessionAction } from "@/features/auth/actions";
import type { BulkImportRowPayload, BulkImportResponse, UnitOfMeasureItem } from "../types";

export async function createUnitAction(input: {
  name: string;
  code: string;
  symbol: string;
  category: string;
  allowDecimal?: boolean;
}): Promise<ServerActionResult<UnitOfMeasureItem>> {
  try {
    const res = await apiClient.graphql<{ createUnit: UnitOfMeasureItem }>(
      `mutation CreateUnit($input: JSON!) { createUnit(input: $input) }`,
      { input },
      { silent: true }
    );
    if (!res.success || !res.data?.createUnit) {
      return { success: false, error: !res.success ? res.error : "Failed to create unit" };
    }
    return { success: true, data: res.data.createUnit };
  } catch (error) {
    return handleServerError(error, "Failed to create unit");
  }
}

export async function resolveAuditActor(): Promise<{ id?: string; name: string; email?: string; role?: string }> {
  const session = await getCurrentSessionAction();
  if (!session) return { name: "Admin", role: "ADMIN" };
  return {
    id: session.id,
    name: session.name || session.email || "Admin",
    email: session.email,
    role: session.role || "ADMIN",
  };
}

export async function bulkImportProductsAction(input: {
  rows: BulkImportRowPayload[];
  autoCreateCategories: boolean;
  duplicateMode: "skip" | "update";
}): Promise<ServerActionResult<BulkImportResponse>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ bulkImportProducts: BulkImportResponse }>(
      `mutation BulkImportProducts($input: JSON!) { bulkImportProducts(input: $input) }`,
      { input: { ...input, performedBy } },
      { silent: true }
    );
    if (!res.success || !res.data?.bulkImportProducts) {
      return { success: false, error: !res.success ? res.error : "Failed to import CSV products" };
    }
    return { success: true, data: res.data.bulkImportProducts };
  } catch (error) {
    return handleServerError(error, "Failed to import CSV products");
  }
}

export async function bulkUpdateProductStatusAction(input: {
  productIds: string[];
  isActive: boolean;
  reason?: string;
}): Promise<ServerActionResult<{ updatedCount: number }>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{ bulkUpdateProductStatus: { updatedCount: number } }>(
      `mutation BulkUpdateProductStatus($input: JSON!) { bulkUpdateProductStatus(input: $input) }`,
      { input: { ...input, performedBy } },
      { silent: true }
    );
    if (!res.success || !res.data?.bulkUpdateProductStatus) {
      return { success: false, error: !res.success ? res.error : "Failed to update products" };
    }
    return { success: true, data: res.data.bulkUpdateProductStatus };
  } catch (error) {
    return handleServerError(error, "Failed to update products");
  }
}
