import { pgTable, uuid, text, integer, timestamp, jsonb, index } from "drizzle-orm/pg-core";

export const systemLogs = pgTable(
  "system_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    level: text("level").notNull().default("INFO"), // SUCCESS | INFO | WARN | ERROR | EXCEPTION
    source: text("source").notNull().default("BACKEND"), // BACKEND | FRONTEND | DATABASE | ELECTRON
    action: text("action").notNull(),
    message: text("message").notNull(),
    httpMethod: text("http_method"),
    routePath: text("route_path"),
    statusCode: integer("status_code"),
    durationMs: integer("duration_ms"),
    errorCode: text("error_code"),
    stackTrace: text("stack_trace"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    actorId: text("actor_id"),
    actorName: text("actor_name"),
    actorRole: text("actor_role"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_system_logs_created_at").on(table.createdAt),
    index("idx_system_logs_level").on(table.level),
    index("idx_system_logs_source").on(table.source),
  ]
);

export type SystemLogRecord = typeof systemLogs.$inferSelect;
export type NewSystemLogRecord = typeof systemLogs.$inferInsert;
