export type SystemLogLevel = "SUCCESS" | "INFO" | "WARN" | "ERROR" | "EXCEPTION";
export type SystemLogSource = "BACKEND" | "FRONTEND" | "DATABASE" | "ELECTRON";

export interface SystemLogEntry {
  id: string;
  level: SystemLogLevel | string;
  source: SystemLogSource | string;
  action: string;
  message: string;
  httpMethod?: string | null;
  routePath?: string | null;
  statusCode?: number | null;
  durationMs?: number | null;
  errorCode?: string | null;
  stackTrace?: string | null;
  metadata?: Record<string, unknown> | null;
  actorId?: string | null;
  actorName?: string | null;
  actorRole?: string | null;
  createdAt: string;
}

export interface SystemLogsSummary {
  total: number;
  successCount: number;
  errorCount: number;
  exceptionCount: number;
  warnCount: number;
}

export interface SystemLogsListResponse {
  items: SystemLogEntry[];
  total: number;
  summary: SystemLogsSummary;
}

export interface SystemLogsViewState {
  items: SystemLogEntry[];
  summary: SystemLogsSummary;
  level: string;
  source: string;
  search: string;
  isLoading: boolean;
}
