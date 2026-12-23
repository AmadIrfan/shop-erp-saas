import type { ReportScheduleConfig } from "../actions/schedule-actions";

export interface ScheduleViewState {
  isLoading: boolean;
  isSaving: boolean;
  isSendingNow: boolean;
  isEnabled: boolean;
  frequency: string;
  sendTime: string;
  channel: string;
  recipientPhone: string;
  recipientEmail: string;
  includeTopProducts: boolean;
  includePaymentBreakdown: boolean;
  lastSentAt: string | null;
  lastStatus: string | null;
  lastError: string | null;
}

export const INITIAL_SCHEDULE_STATE: ScheduleViewState = {
  isLoading: true,
  isSaving: false,
  isSendingNow: false,
  isEnabled: false,
  frequency: "DAILY",
  sendTime: "21:00",
  channel: "WHATSAPP",
  recipientPhone: "",
  recipientEmail: "",
  includeTopProducts: true,
  includePaymentBreakdown: true,
  lastSentAt: null,
  lastStatus: null,
  lastError: null,
};

export function applyScheduleConfig(
  prev: ScheduleViewState,
  cfg: ReportScheduleConfig
): ScheduleViewState {
  return {
    ...prev,
    isLoading: false,
    isEnabled: cfg.isEnabled,
    frequency: cfg.frequency || "DAILY",
    sendTime: cfg.sendTime || "21:00",
    channel: cfg.channel || "WHATSAPP",
    recipientPhone: cfg.recipientPhone || "",
    recipientEmail: cfg.recipientEmail || "",
    includeTopProducts: cfg.includeTopProducts,
    includePaymentBreakdown: cfg.includePaymentBreakdown,
    lastSentAt: cfg.lastSentAt,
    lastStatus: cfg.lastStatus,
    lastError: cfg.lastError,
  };
}
