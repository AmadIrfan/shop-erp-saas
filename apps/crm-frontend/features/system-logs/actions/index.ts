"use server";

import { apiClient, type ApiResponse } from "@/lib/api-client";
import type { SystemLogEntry, SystemLogsListResponse } from "../types";

export async function fetchSystemLogsAction(filter?: {
  level?: string;
  source?: string;
  search?: string;
  limit?: number;
}): Promise<ApiResponse<SystemLogsListResponse>> {
  const query = `
    query SystemLogs($filter: JSON) {
      systemLogs(filter: $filter)
    }
  `;
  const res = await apiClient.graphql<{ systemLogs: SystemLogsListResponse }>(query, {
    filter: filter || {},
  });
  if (!res.success) return res;
  return { success: true, data: res.data.systemLogs };
}

export async function fetchSystemLogByIdAction(
  id: string
): Promise<ApiResponse<SystemLogEntry | null>> {
  const query = `
    query SystemLogById($id: String!) {
      systemLogById(id: $id)
    }
  `;
  const res = await apiClient.graphql<{ systemLogById: SystemLogEntry | null }>(query, { id });
  if (!res.success) return res;
  return { success: true, data: res.data.systemLogById };
}

export async function clearSystemLogsAction(
  olderThanDays?: number
): Promise<ApiResponse<{ clearedBefore?: string; clearedAll?: boolean }>> {
  const mutation = `
    mutation ClearSystemLogs($olderThanDays: Float) {
      clearSystemLogs(olderThanDays: $olderThanDays)
    }
  `;
  const res = await apiClient.graphql<{ clearSystemLogs: { clearedBefore?: string; clearedAll?: boolean } }>(
    mutation,
    { olderThanDays }
  );
  if (!res.success) return res;
  return { success: true, data: res.data.clearSystemLogs };
}
