import * as fs from "fs";
import * as path from "path";
import { getLogsDir } from "@/common/app-paths";
import { getLocalDateString } from "@/common/local-date";

const SENSITIVE_KEY_PATTERN = /(password|passphrase|token|secret|apikey|api_key|authorization|cookie|anonkey|service_role|privatekey)/i;
const MAX_STRING_LEN = 1500;

export function sanitizeLogValue(value: unknown, depth = 0): unknown {
  if (depth > 4) return "[MaxDepth]";
  if (value === null || value === undefined) return value;
  if (typeof value === "string") {
    return value.length > MAX_STRING_LEN ? `${value.slice(0, MAX_STRING_LEN)}...[truncated]` : value;
  }
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) {
    return value.slice(0, 25).map((item) => sanitizeLogValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SENSITIVE_KEY_PATTERN.test(k) ? "[REDACTED]" : sanitizeLogValue(v, depth + 1);
    }
    return out;
  }
  return String(value);
}

export function sanitizeLogMetadata(metadata?: Record<string, unknown> | null): Record<string, unknown> | null {
  if (!metadata || typeof metadata !== "object") return null;
  return sanitizeLogValue(metadata) as Record<string, unknown>;
}

export function appendLogToDisk(entry: Record<string, unknown>): void {
  try {
    const dateStamp = getLocalDateString();
    const filePath = path.join(getLogsDir(), `system-${dateStamp}.log`);
    fs.appendFileSync(filePath, `${JSON.stringify(entry)}\n`, "utf8");
  } catch {
    // Disk log mirroring must never interrupt application execution
  }
}
