import type { Client } from "pg";

const PROVENANCE_TABLES = [
  "categories",
  "products",
  "customers",
  "orders",
  "stock_locations",
  "users",
];

/**
 * Ensures provenance columns (created_by_id, created_by_name, created_by_role,
 * created_via, updated_by_id, updated_by_name, updated_by_role) and actor/source
 * columns on all audit & activity tables exist idempotently.
 */
export async function ensureProvenanceColumns(client: Client): Promise<void> {
  for (const tbl of PROVENANCE_TABLES) {
    await client.query(`
      ALTER TABLE "${tbl}" ADD COLUMN IF NOT EXISTS "created_by_id" uuid;
      ALTER TABLE "${tbl}" ADD COLUMN IF NOT EXISTS "created_by_name" text;
      ALTER TABLE "${tbl}" ADD COLUMN IF NOT EXISTS "created_by_role" text;
      ALTER TABLE "${tbl}" ADD COLUMN IF NOT EXISTS "created_via" text NOT NULL DEFAULT 'MANUAL';
      ALTER TABLE "${tbl}" ADD COLUMN IF NOT EXISTS "updated_by_id" uuid;
      ALTER TABLE "${tbl}" ADD COLUMN IF NOT EXISTS "updated_by_name" text;
      ALTER TABLE "${tbl}" ADD COLUMN IF NOT EXISTS "updated_by_role" text;
    `);
  }

  await client.query(`
    ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "performed_by_id" uuid;
    ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "performed_by_name" text;
    ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "performed_by_role" text;
    ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "source" text NOT NULL DEFAULT 'MANUAL';

    ALTER TABLE "product_activities" ADD COLUMN IF NOT EXISTS "performed_by_role" text;
    ALTER TABLE "product_activities" ADD COLUMN IF NOT EXISTS "source" text NOT NULL DEFAULT 'MANUAL';

    ALTER TABLE "category_activities" ADD COLUMN IF NOT EXISTS "performed_by_id" uuid;
    ALTER TABLE "category_activities" ADD COLUMN IF NOT EXISTS "performed_by_role" text;
    ALTER TABLE "category_activities" ADD COLUMN IF NOT EXISTS "source" text NOT NULL DEFAULT 'MANUAL';

    ALTER TABLE "customer_activities" ADD COLUMN IF NOT EXISTS "performed_by_id" uuid;
    ALTER TABLE "customer_activities" ADD COLUMN IF NOT EXISTS "performed_by_role" text;
    ALTER TABLE "customer_activities" ADD COLUMN IF NOT EXISTS "source" text NOT NULL DEFAULT 'MANUAL';

    ALTER TABLE "message_logs" ADD COLUMN IF NOT EXISTS "sent_by_id" uuid;
    ALTER TABLE "message_logs" ADD COLUMN IF NOT EXISTS "sent_by_role" text;
  `);
}
