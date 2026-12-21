import type { Client } from "pg";

export async function ensureBackupTablesAndColumns(client: Client): Promise<void> {
  await client.query(`
    ALTER TABLE "backup_configurations" ADD COLUMN IF NOT EXISTS "cloud_provider" text NOT NULL DEFAULT 'LOCAL_ONLY';
    ALTER TABLE "backup_configurations" ADD COLUMN IF NOT EXISTS "supabase_url" text;
    ALTER TABLE "backup_configurations" ADD COLUMN IF NOT EXISTS "supabase_bucket" text NOT NULL DEFAULT 'shop-backups';
    ALTER TABLE "backup_configurations" ADD COLUMN IF NOT EXISTS "cloud_account_email" text;
    ALTER TABLE "backup_configurations" ADD COLUMN IF NOT EXISTS "cloud_user_id" text;
    ALTER TABLE "backup_configurations" ADD COLUMN IF NOT EXISTS "backup_mode" text NOT NULL DEFAULT 'INCREMENTAL';
    ALTER TABLE "backup_configurations" ADD COLUMN IF NOT EXISTS "encryption_enabled" boolean NOT NULL DEFAULT true;

    CREATE TABLE IF NOT EXISTS "backup_snapshots" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "store_id" uuid REFERENCES "store_settings"("id") ON DELETE CASCADE,
      "file_name" text NOT NULL,
      "snapshot_type" text NOT NULL DEFAULT 'INCREMENTAL',
      "is_encrypted" boolean NOT NULL DEFAULT true,
      "destination" text NOT NULL DEFAULT 'LOCAL',
      "cloud_path" text,
      "file_size_bytes" integer NOT NULL DEFAULT 0,
      "changed_records_count" integer NOT NULL DEFAULT 0,
      "since_timestamp" timestamp,
      "record_summary" jsonb DEFAULT '{}'::jsonb,
      "status" text NOT NULL DEFAULT 'SUCCESS',
      "error_message" text,
      "triggered_by_name" text NOT NULL DEFAULT 'System',
      "triggered_by_role" text NOT NULL DEFAULT 'SYSTEM',
      "created_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "idx_backup_snapshots_store_created" ON "backup_snapshots"("store_id", "created_at");
  `);
}
