"use server";

import { apiClient, type ApiResponse } from "@/lib/api-client";
import type { DailySalesReportPayload } from "../types";

export async function fetchDailySalesReportAction(params: {
  startDate: string;
  endDate: string;
  storeLocationId?: string;
}): Promise<ApiResponse<DailySalesReportPayload>> {
  const res = await apiClient.graphql<{ dailySalesReport: DailySalesReportPayload }>(
    `query DailySalesReport($startDate: String!, $endDate: String!, $storeLocationId: String) {
      dailySalesReport(startDate: $startDate, endDate: $endDate, storeLocationId: $storeLocationId) {
        startDate
        endDate
        locations
        summary
        paymentBreakdown
        cashierBreakdown
        topProducts
        trend
        orders
      }
    }`,
    {
      startDate: params.startDate,
      endDate: params.endDate,
      storeLocationId: params.storeLocationId || undefined,
    }
  );

  if (!res.success || !res.data?.dailySalesReport) {
    return { success: false, error: res.success ? "Failed to load daily sales report" : res.error };
  }
  return { success: true, data: res.data.dailySalesReport };
}
