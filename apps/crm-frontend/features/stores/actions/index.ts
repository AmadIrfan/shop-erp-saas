"use server";

import { revalidatePath } from "next/cache";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";

export interface StoreLocationRecord {
  id: string;
  name: string;
  code: string | null;
  type?: string | null;
  description?: string | null;
  isDefault?: boolean;
  isActive: boolean;
}

export async function fetchAllStoresAction(): Promise<ServerActionResult<StoreLocationRecord[]>> {
  try {
    const res = await apiClient.graphql<{ allStockLocations: StoreLocationRecord[] }>(
      `query AllStockLocations {
        allStockLocations { id name code type description isDefault isActive }
      }`,
      undefined,
      { silent: true }
    );
    if (!res.success || !res.data?.allStockLocations) {
      return { success: false, error: !res.success ? res.error : "Failed to load stores" };
    }
    return { success: true, data: res.data.allStockLocations };
  } catch (error) {
    return handleServerError(error, "Failed to load stores");
  }
}

export async function saveStoreLocationAction(input: {
  id?: string;
  name: string;
  code: string;
  type?: string;
  description?: string;
  isDefault?: boolean;
}): Promise<ServerActionResult<StoreLocationRecord>> {
  try {
    const res = await apiClient.graphql<{ saveStockLocation: StoreLocationRecord }>(
      `mutation SaveStockLocation($input: SaveStockLocationInput!) {
        saveStockLocation(input: $input) { id name code type description isDefault isActive }
      }`,
      { input },
      { silent: true }
    );
    if (!res.success || !res.data?.saveStockLocation) {
      return { success: false, error: !res.success ? res.error : "Failed to save store" };
    }
    revalidatePath("/stores");
    revalidatePath("/products");
    revalidatePath("/settings");
    return { success: true, data: res.data.saveStockLocation };
  } catch (error) {
    return handleServerError(error, "Failed to save store");
  }
}

export async function toggleStoreLocationStatusAction(
  id: string,
  isActive: boolean
): Promise<ServerActionResult<StoreLocationRecord>> {
  try {
    const res = await apiClient.graphql<{ toggleStockLocationStatus: StoreLocationRecord }>(
      `mutation ToggleStockLocationStatus($id: String!, $isActive: Boolean!) {
        toggleStockLocationStatus(id: $id, isActive: $isActive) { id name code type description isDefault isActive }
      }`,
      { id, isActive },
      { silent: true }
    );
    if (!res.success || !res.data?.toggleStockLocationStatus) {
      return { success: false, error: !res.success ? res.error : "Failed to update store status" };
    }
    revalidatePath("/stores");
    revalidatePath("/products");
    return { success: true, data: res.data.toggleStockLocationStatus };
  } catch (error) {
    return handleServerError(error, "Failed to update store status");
  }
}
