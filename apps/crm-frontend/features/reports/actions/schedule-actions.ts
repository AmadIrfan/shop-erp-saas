"use server";

import { apiClient, type ApiResponse } from "@/lib/api-client";

export interface ReportScheduleConfig {
  id: string;
  isEnabled: boolean;
  frequency: string;
  sendTime: string;
  channel: string;
  recipientPhone: string | null;
  recipientEmail: string | null;
  includeTopProducts: boolean;
  includePaymentBreakdown: boolean;
  lastSentAt: string | null;
  lastStatus: string | null;
  lastError: string | null;
}

export interface SaveReportSchedulePayload {
  isEnabled: boolean;
  frequency: string;
  sendTime: string;
  channel: string;
  recipientPhone?: string;
  recipientEmail?: string;
  includeTopProducts: boolean;
  includePaymentBreakdown: boolean;
}

const SCHEDULE_FIELDS = `
  id isEnabled frequency sendTime channel
  recipientPhone recipientEmail includeTopProducts
  includePaymentBreakdown lastSentAt lastStatus lastError
`;

export async function fetchReportScheduleAction(): Promise<ApiResponse<ReportScheduleConfig>> {
  const res = await apiClient.graphql<{ reportSchedule: ReportScheduleConfig }>(
    `query GetReportSchedule { reportSchedule { ${SCHEDULE_FIELDS} } }`
  );
  if (!res.success || !res.data?.reportSchedule) {
    return { success: false, error: res.success ? "Failed to load report schedule" : res.error };
  }
  return { success: true, data: res.data.reportSchedule };
}

export async function saveReportScheduleAction(
  input: SaveReportSchedulePayload
): Promise<ApiResponse<ReportScheduleConfig>> {
  const res = await apiClient.graphql<{ saveReportSchedule: ReportScheduleConfig }>(
    `mutation SaveReportSchedule($input: SaveReportScheduleInput!) {
      saveReportSchedule(input: $input) { ${SCHEDULE_FIELDS} }
    }`,
    { input }
  );
  if (!res.success || !res.data?.saveReportSchedule) {
    return { success: false, error: res.success ? "Failed to save report schedule" : res.error };
  }
  return { success: true, data: res.data.saveReportSchedule };
}

export async function sendScheduledReportNowAction(): Promise<ApiResponse<ReportScheduleConfig>> {
  const res = await apiClient.graphql<{ sendScheduledReportNow: ReportScheduleConfig }>(
    `mutation SendScheduledReportNow { sendScheduledReportNow { ${SCHEDULE_FIELDS} } }`
  );
  if (!res.success || !res.data?.sendScheduledReportNow) {
    return { success: false, error: res.success ? "Failed to send scheduled report" : res.error };
  }
  return { success: true, data: res.data.sendScheduledReportNow };
}
