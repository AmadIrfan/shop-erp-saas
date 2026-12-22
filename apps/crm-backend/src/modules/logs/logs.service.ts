import { Injectable } from "@nestjs/common";
import { and, desc, eq, gte, ilike, lte, or, sql, type SQL } from "drizzle-orm";
import { db, systemLogs, type SystemLogRecord } from "@/database";
import { appendLogToDisk, sanitizeLogMetadata } from "./log-sanitizer";
import { formatLocalIsoTimestamp } from "@/common/local-date";

export type SystemLogLevel = "SUCCESS" | "INFO" | "WARN" | "ERROR" | "EXCEPTION";
export type SystemLogSource = "BACKEND" | "FRONTEND" | "DATABASE" | "ELECTRON";

export interface CreateSystemLogInput {
  level?: SystemLogLevel;
  source?: SystemLogSource;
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
}

export interface ListSystemLogsFilter {
  level?: string;
  source?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
  limit?: number;
  offset?: number;
}

export async function persistSystemLog(input: CreateSystemLogInput): Promise<SystemLogRecord | null> {
  const level = input.level || "INFO";
  const source = input.source || "BACKEND";
  const sanitizedMeta = sanitizeLogMetadata(input.metadata);
  const stackTrace = input.stackTrace ? input.stackTrace.slice(0, 12000) : null;

  if (level === "ERROR" || level === "EXCEPTION" || level === "WARN") {
    appendLogToDisk({
      timestamp: formatLocalIsoTimestamp(),
      level,
      source,
      action: input.action,
      message: input.message,
      statusCode: input.statusCode ?? null,
      routePath: input.routePath ?? null,
      errorCode: input.errorCode ?? null,
    });
  }

  try {
    const [created] = await db
      .insert(systemLogs)
      .values({
        level,
        source,
        action: input.action.slice(0, 200),
        message: input.message.slice(0, 4000),
        httpMethod: input.httpMethod ?? null,
        routePath: input.routePath ?? null,
        statusCode: input.statusCode ?? null,
        durationMs: input.durationMs ?? null,
        errorCode: input.errorCode ?? null,
        stackTrace,
        metadata: sanitizedMeta,
        actorId: input.actorId ?? null,
        actorName: input.actorName ?? null,
        actorRole: input.actorRole ?? null,
      })
      .returning();
    return created ?? null;
  } catch (err) {
    console.error("[SystemLogs] Failed to persist log:", err instanceof Error ? err.message : String(err));
    return null;
  }
}

@Injectable()
export class LogsService {
  async record(input: CreateSystemLogInput) {
    return await persistSystemLog(input);
  }

  async list(filter: ListSystemLogsFilter = {}) {
    const conditions: SQL[] = [];
    if (filter.level && filter.level !== "ALL") {
      conditions.push(eq(systemLogs.level, filter.level.toUpperCase()));
    }
    if (filter.source && filter.source !== "ALL") {
      conditions.push(eq(systemLogs.source, filter.source.toUpperCase()));
    }
    if (filter.search?.trim()) {
      const q = `%${filter.search.trim()}%`;
      const searchCond = or(
        ilike(systemLogs.action, q),
        ilike(systemLogs.message, q),
        ilike(systemLogs.routePath, q),
        ilike(systemLogs.actorName, q),
        ilike(systemLogs.errorCode, q)
      );
      if (searchCond) conditions.push(searchCond);
    }
    if (filter.fromDate) {
      const d = new Date(filter.fromDate);
      if (!Number.isNaN(d.getTime())) conditions.push(gte(systemLogs.createdAt, d));
    }
    if (filter.toDate) {
      const d = new Date(filter.toDate);
      if (!Number.isNaN(d.getTime())) {
        d.setHours(23, 59, 59, 999);
        conditions.push(lte(systemLogs.createdAt, d));
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const limit = Math.min(Math.max(Number(filter.limit) || 100, 1), 500);
    const offset = Math.max(Number(filter.offset) || 0, 0);

    const [items, countRows, summaryRows] = await Promise.all([
      db.select().from(systemLogs).where(whereClause).orderBy(desc(systemLogs.createdAt)).limit(limit).offset(offset),
      db.select({ count: sql<number>`count(*)::int` }).from(systemLogs).where(whereClause),
      db
        .select({
          total: sql<number>`count(*)::int`,
          successCount: sql<number>`count(*) filter (where ${systemLogs.level} = 'SUCCESS')::int`,
          errorCount: sql<number>`count(*) filter (where ${systemLogs.level} = 'ERROR')::int`,
          exceptionCount: sql<number>`count(*) filter (where ${systemLogs.level} = 'EXCEPTION')::int`,
          warnCount: sql<number>`count(*) filter (where ${systemLogs.level} = 'WARN')::int`,
        })
        .from(systemLogs),
    ]);

    return {
      items,
      total: countRows[0]?.count ?? 0,
      summary: summaryRows[0] ?? { total: 0, successCount: 0, errorCount: 0, exceptionCount: 0, warnCount: 0 },
    };
  }

  async getById(id: string): Promise<SystemLogRecord | null> {
    const [row] = await db.select().from(systemLogs).where(eq(systemLogs.id, id)).limit(1);
    return row ?? null;
  }

  async clearLogs(olderThanDays?: number) {
    if (olderThanDays && olderThanDays > 0) {
      const cutoff = new Date(Date.now() - olderThanDays * 86_400_000);
      await db.delete(systemLogs).where(lte(systemLogs.createdAt, cutoff));
      return { clearedBefore: formatLocalIsoTimestamp(cutoff) };
    }
    await db.delete(systemLogs);
    return { clearedAll: true };
  }
}
