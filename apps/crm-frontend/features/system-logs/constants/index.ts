import type { SystemLogsSummary, SystemLogsViewState } from "../types";

export const LOG_LEVEL_OPTIONS = [
  { value: "ALL", label: "All Levels" },
  { value: "SUCCESS", label: "Success" },
  { value: "ERROR", label: "Errors" },
  { value: "EXCEPTION", label: "Exceptions" },
  { value: "WARN", label: "Warnings" },
  { value: "INFO", label: "Info" },
];

export const LOG_SOURCE_OPTIONS = [
  { value: "ALL", label: "All Sources" },
  { value: "BACKEND", label: "Backend" },
  { value: "FRONTEND", label: "Frontend" },
  { value: "DATABASE", label: "Database" },
  { value: "ELECTRON", label: "Electron" },
];

export const EMPTY_LOGS_SUMMARY: SystemLogsSummary = {
  total: 0,
  successCount: 0,
  errorCount: 0,
  exceptionCount: 0,
  warnCount: 0,
};

export const INITIAL_LOGS_VIEW_STATE: SystemLogsViewState = {
  items: [],
  summary: EMPTY_LOGS_SUMMARY,
  level: "ALL",
  source: "ALL",
  search: "",
  isLoading: false,
};

export const LOG_LEVEL_CLASS_MAP: Record<string, string> = {
  SUCCESS: "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  INFO: "border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  WARN: "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  ERROR: "border-destructive/50 bg-destructive/10 text-destructive",
  EXCEPTION: "border-destructive bg-destructive/15 text-destructive font-bold",
};
