"use server";

import { revalidatePath } from "next/cache";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import { resolveAuditActor } from "@/features/products/actions/bulk-import-actions";

export interface UnitRecord {
  id: string;
  code: string;
  name: string;
  symbol: string;
  category: string;
  allowDecimal: boolean;
  baseUnitCode?: string | null;
  conversionFactor?: string | null;
  isActive: boolean;
  productCount: number;
}

export async function fetchAllUnitsAction(): Promise<ServerActionResult<UnitRecord[]>> {
  try {
    const res = await apiClient.graphql<{ allUnits: UnitRecord[] }>(
      `query AllUnits { allUnits }`,
      undefined,
      { silent: true }
    );
    if (!res.success || !res.data?.allUnits) {
      return { success: false, error: !res.success ? res.error : "Failed to load units" };
    }
    return { success: true, data: res.data.allUnits };
  } catch (error) {
    return handleServerError(error, "Failed to load units");
  }
}

export async function saveUnitRecordAction(input: {
  id?: string;
  name: string;
  code: string;
  symbol: string;
  category: string;
  allowDecimal?: boolean;
  baseUnitCode?: string;
  conversionFactor?: string;
}): Promise<ServerActionResult<UnitRecord>> {
  try {
    const res = await apiClient.graphql<{ saveUnit: UnitRecord }>(
      `mutation SaveUnit($input: JSON!) { saveUnit(input: $input) }`,
      { input },
      { silent: true }
    );
    if (!res.success || !res.data?.saveUnit) {
      return { success: false, error: !res.success ? res.error : "Failed to save unit" };
    }
    revalidatePath("/units");
    revalidatePath("/products");
    return { success: true, data: res.data.saveUnit };
  } catch (error) {
    return handleServerError(error, "Failed to save unit");
  }
}

export async function toggleUnitStatusAction(
  id: string,
  isActive: boolean
): Promise<ServerActionResult<UnitRecord>> {
  try {
    const res = await apiClient.graphql<{ toggleUnitStatus: UnitRecord }>(
      `mutation ToggleUnitStatus($id: String!, $isActive: Boolean!) { toggleUnitStatus(id: $id, isActive: $isActive) }`,
      { id, isActive },
      { silent: true }
    );
    if (!res.success || !res.data?.toggleUnitStatus) {
      return { success: false, error: !res.success ? res.error : "Failed to update unit status" };
    }
    revalidatePath("/units");
    revalidatePath("/products");
    return { success: true, data: res.data.toggleUnitStatus };
  } catch (error) {
    return handleServerError(error, "Failed to update unit status");
  }
}

export async function migrateAndDeleteUnitAction(input: {
  sourceUnitId: string;
  targetUnitId?: string;
  deleteSource: boolean;
}): Promise<ServerActionResult<{ success: boolean; migratedCount: number; deleted: boolean }>> {
  try {
    const performedBy = await resolveAuditActor();
    const res = await apiClient.graphql<{
      migrateAndDeleteUnit: { success: boolean; migratedCount: number; deleted: boolean };
    }>(
      `mutation MigrateAndDeleteUnit($input: JSON!) { migrateAndDeleteUnit(input: $input) }`,
      { input: { ...input, performedBy } },
      { silent: true }
    );
    if (!res.success || !res.data?.migrateAndDeleteUnit) {
      return { success: false, error: !res.success ? res.error : "Failed to migrate/delete unit" };
    }
    revalidatePath("/units");
    revalidatePath("/products");
    return { success: true, data: res.data.migrateAndDeleteUnit };
  } catch (error) {
    return handleServerError(error, "Failed to migrate/delete unit");
  }
}
