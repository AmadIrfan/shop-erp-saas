import type { Client } from "pg";

/**
 * Provisions a least-privilege PostgreSQL application role (shop_crm_app)
 * without SUPERUSER, CREATEDB, CREATEROLE, or DROP DATABASE privileges.
 * Runs idempotently when connected as a privileged/owner role.
 */
export async function ensureLeastPrivilegeAppRole(client: Client): Promise<void> {
  try {
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'shop_crm_app') THEN
          CREATE ROLE shop_crm_app WITH NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOLOGIN;
        END IF;
      END
      $$;
      GRANT USAGE ON SCHEMA public TO shop_crm_app;
      GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO shop_crm_app;
      GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO shop_crm_app;
      ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO shop_crm_app;
      ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO shop_crm_app;
    `);
  } catch (err) {
    // Non-fatal when already running under a non-superuser role
    console.warn(
      "[Security] Least-privilege role sync notice:",
      err instanceof Error ? err.message : String(err)
    );
  }
}
