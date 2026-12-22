import type { Client } from "pg";

export async function ensureSystemLogsTable(client: Client): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS "system_logs" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "level" text NOT NULL DEFAULT 'INFO',
      "source" text NOT NULL DEFAULT 'BACKEND',
      "action" text NOT NULL,
      "message" text NOT NULL,
      "http_method" text,
      "route_path" text,
      "status_code" integer,
      "duration_ms" integer,
      "error_code" text,
      "stack_trace" text,
      "metadata" jsonb,
      "actor_id" text,
      "actor_name" text,
      "actor_role" text,
      "created_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "idx_system_logs_created_at" ON "system_logs"("created_at" DESC);
    CREATE INDEX IF NOT EXISTS "idx_system_logs_level" ON "system_logs"("level");
    CREATE INDEX IF NOT EXISTS "idx_system_logs_source" ON "system_logs"("source");
  `);
}
