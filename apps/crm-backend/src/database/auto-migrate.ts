import { Pool, type Client } from "pg";
import { CREATE_TABLES_SQL } from "./ddl";
import { parseDbConfig } from "./index";
import { env } from "./env";
import { ensureCatalogTablesAndSeeds } from "./catalog-migration";
import { ensureTilesAndReasonsTablesAndSeeds } from "./tiles-and-reasons-migration";
import { ensurePosTablesAndColumns } from "./pos-migration";
import { ensureProvenanceColumns } from "./provenance-migration";
import { ensureMessageTemplatesTableAndSeeds } from "./template-queries";
import { ensureBackupTablesAndColumns } from "./backup-migration";
import { ensureSystemLogsTable } from "./system-logs-migration";
import { ensureLeastPrivilegeAppRole } from "./role-security";
import {
  INITIAL_CURRENCIES,
  INITIAL_COUNTRIES,
  INITIAL_PAYMENT_METHODS,
  INITIAL_INDUSTRY_TEMPLATES,
  INITIAL_DENOMINATIONS,
  INITIAL_SETUP_STEPS,
  INITIAL_STOCK_LOCATIONS,
  INITIAL_KEYBOARD_SHORTCUTS,
} from "./seeds";

let isDbReady = false;

async function createDatabaseIfMissing(connStr: string, targetDb: string): Promise<void> {
  const cfg = parseDbConfig(connStr);
  const maintPool = new Pool({ ...cfg, database: "postgres" });
  try {
    const res = await maintPool.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [targetDb]);
    if (res.rowCount === 0) {
      console.log(`[AutoMigrate] Database "${targetDb}" does not exist. Creating...`);
      await maintPool.query(`CREATE DATABASE "${targetDb}";`);
      console.log(`[AutoMigrate] Database "${targetDb}" created successfully.`);
    }
  } catch (err) {
    console.warn(`[AutoMigrate] Notice during db check:`, err instanceof Error ? err.message : String(err));
  } finally {
    await maintPool.end();
  }
}

async function seedInitialData(client: Client): Promise<void> {
  // 1. Setup Steps
  await client.query(`DELETE FROM setup_steps WHERE step_number > 5;`);
  for (const s of INITIAL_SETUP_STEPS) {
    await client.query(
      `INSERT INTO setup_steps (step_number, step_code, title, subtitle, icon, display_order, is_required, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, true)
       ON CONFLICT (step_number) DO UPDATE SET
         step_code = EXCLUDED.step_code, title = EXCLUDED.title, subtitle = EXCLUDED.subtitle,
         icon = EXCLUDED.icon, display_order = EXCLUDED.display_order, is_required = EXCLUDED.is_required`,
      [s.stepNumber, s.stepCode, s.title, s.subtitle, s.icon, s.displayOrder, s.isRequired]
    );
  }

  // 2. Currencies & Countries
  for (const c of INITIAL_CURRENCIES) {
    await client.query(
      `INSERT INTO currencies (code, name, symbol, symbol_placement, decimal_places, is_default, is_enabled, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, true, true) ON CONFLICT (code) DO NOTHING`,
      [c.code, c.name, c.symbol, c.symbolPlacement, c.decimalPlaces, c.isDefault || false]
    );
  }
  for (const country of INITIAL_COUNTRIES) {
    await client.query(
      `INSERT INTO countries (iso_code, name, phone_code, default_currency_code, is_active)
       VALUES ($1, $2, $3, $4, true) ON CONFLICT (iso_code) DO NOTHING`,
      [country.isoCode, country.name, country.phoneCode, country.defaultCurrencyCode]
    );
  }

  // 3. Payment Methods & Denominations
  for (const pm of INITIAL_PAYMENT_METHODS) {
    await client.query(
      `INSERT INTO payment_methods (code, display_name, icon, is_enabled, allows_change, requires_reference, requires_customer_reference, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
       ON CONFLICT (code) DO UPDATE SET display_name = EXCLUDED.display_name, icon = EXCLUDED.icon`,
      [pm.code, pm.displayName, pm.icon, pm.isEnabled, pm.allowsChange, pm.requiresReference, pm.requiresCustomerReference, pm.displayOrder]
    );
  }
  for (const d of INITIAL_DENOMINATIONS) {
    await client.query(
      `INSERT INTO currency_denominations (currency_code, value, display_label, display_order, is_active)
       VALUES ($1, $2, $3, $4, true) ON CONFLICT DO NOTHING`,
      [d.currencyCode, d.value, d.displayLabel, d.displayOrder]
    );
  }

  // 4. Industry Templates (Hardware & Sanitary Store first)
  for (const it of INITIAL_INDUSTRY_TEMPLATES) {
    await client.query(
      `INSERT INTO industry_templates (code, name, icon, description, starter_categories, is_active)
       VALUES ($1, $2, $3, $4, $5, true)
       ON CONFLICT (code) DO UPDATE SET
         name = EXCLUDED.name, icon = EXCLUDED.icon, description = EXCLUDED.description,
         starter_categories = EXCLUDED.starter_categories, is_active = true`,
      [it.code, it.name, it.icon, it.description, JSON.stringify(it.starterCategories)]
    );
  }

  // 5. Stock Locations (1 Main Shop + 3 Godowns)
  await client.query(`CREATE UNIQUE INDEX IF NOT EXISTS "idx_stock_locations_code" ON "stock_locations"("code");`);
  for (const sl of INITIAL_STOCK_LOCATIONS) {
    await client.query(
      `INSERT INTO stock_locations (code, name, type, description, is_default, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, true)
       ON CONFLICT (code) DO UPDATE SET
         name = EXCLUDED.name, type = EXCLUDED.type,
         description = EXCLUDED.description, is_default = EXCLUDED.is_default, display_order = EXCLUDED.display_order`,
      [sl.code, sl.name, sl.type, sl.description, sl.isDefault, sl.displayOrder]
    );
  }

  // 6. Cashier Keyboard Shortcuts (POS 10 Hotkeys)
  await client.query(`CREATE UNIQUE INDEX IF NOT EXISTS "idx_keyboard_shortcuts_action" ON "keyboard_shortcuts"("action_code");`);
  for (const ks of INITIAL_KEYBOARD_SHORTCUTS) {
    await client.query(
      `INSERT INTO keyboard_shortcuts (action_code, action_name, key_combination, category, is_enabled, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, true)
       ON CONFLICT (action_code) DO UPDATE SET
         action_name = EXCLUDED.action_name,
         category = EXCLUDED.category,
         display_order = EXCLUDED.display_order`,
      [ks.actionCode, ks.actionName, ks.keyCombination, ks.category, ks.isEnabled, ks.displayOrder]
    );
  }
}

export async function ensureDatabaseAndTablesExist(connectionString?: string): Promise<boolean> {
  if (isDbReady) return true;

  const connStr = connectionString || env.DATABASE_URL;
  const poolConfig = parseDbConfig(connStr);
  const targetDb = poolConfig.database || "shop_crm";

  try {
    await createDatabaseIfMissing(connStr, targetDb);

    const pool = new Pool(poolConfig);
    const client = await pool.connect();

    try {
      await client.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');

      const tableCheck = await client.query(
        `SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'setup_steps'`
      );

      if (tableCheck.rowCount === 0) {
        console.log("[AutoMigrate] Tables not found. Executing initial DDL schema...");
        await client.query(CREATE_TABLES_SQL);
      } else {
        await client.query(`
          ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "app_name" text NOT NULL DEFAULT 'Shop POS';
          ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "app_icon" text NOT NULL DEFAULT 'storefront';
          CREATE TABLE IF NOT EXISTS "user_preferences" (
            "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
            "user_id" uuid REFERENCES "users"("id") ON DELETE CASCADE,
            "preference_key" text NOT NULL DEFAULT 'dashboard_tiles',
            "pinned_tile_ids" jsonb NOT NULL DEFAULT '[]'::jsonb,
            "updated_at" timestamp NOT NULL DEFAULT now(),
            "created_at" timestamp NOT NULL DEFAULT now()
          );
          CREATE UNIQUE INDEX IF NOT EXISTS "idx_user_preferences_key_user" ON "user_preferences"("user_id", "preference_key");
        `);
      }

      // Always synchronize baseline metadata presets (idempotent upserts)
      await seedInitialData(client);
      await ensureCatalogTablesAndSeeds(client);
      await ensureTilesAndReasonsTablesAndSeeds(client);
      await ensurePosTablesAndColumns(client);
      await ensureProvenanceColumns(client);
      await ensureMessageTemplatesTableAndSeeds(client);
      await ensureBackupTablesAndColumns(client);
      await ensureSystemLogsTable(client);
      await ensureLeastPrivilegeAppRole(client);
      console.log("[AutoMigrate] Baseline metadata, catalog, tiles & reasons synchronized successfully.");

      isDbReady = true;
      return true;
    } finally {
      client.release();
      await pool.end();
    }
  } catch (err) {
    console.error("[AutoMigrate] Auto-provisioning notice:", err instanceof Error ? err.message : String(err));
    return false;
  }
}
