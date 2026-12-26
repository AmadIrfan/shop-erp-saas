"use server";

import { apiClient, type ApiResponse } from "@/lib/api-client";

export async function fetchCompletedToursAction(): Promise<ApiResponse<string[]>> {
  const res = await apiClient.graphql<{ completedTours: string[] }>(
    `query CompletedTours { completedTours }`,
    undefined,
    { silent: true }
  );
  if (!res.success || !Array.isArray(res.data?.completedTours)) {
    return { success: false, error: res.success ? "Failed to load tours" : res.error };
  }
  return { success: true, data: res.data.completedTours };
}

export async function markTourCompletedAction(tourId: string): Promise<ApiResponse<string[]>> {
  const res = await apiClient.graphql<{ markTourCompleted: string[] }>(
    `mutation MarkTourCompleted($tourId: String!) { markTourCompleted(tourId: $tourId) }`,
    { tourId },
    { silent: true }
  );
  if (!res.success || !Array.isArray(res.data?.markTourCompleted)) {
    return { success: false, error: res.success ? "Failed to save tour state" : res.error };
  }
  return { success: true, data: res.data.markTourCompleted };
}

export async function resetAllToursAction(): Promise<ApiResponse<{ success: boolean }>> {
  const res = await apiClient.graphql<{ resetAllTours: { success: boolean } }>(
    `mutation ResetAllTours { resetAllTours { success } }`,
    undefined,
    { silent: true }
  );
  if (!res.success) return { success: false, error: res.error };
  return { success: true, data: { success: true } };
}
