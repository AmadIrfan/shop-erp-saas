import { pool } from "./index";
import {
  INITIAL_CURRENCIES,
  INITIAL_COUNTRIES,
  INITIAL_PAYMENT_METHODS,
  INITIAL_INDUSTRY_TEMPLATES,
  INITIAL_DENOMINATIONS,
  INITIAL_SETUP_STEPS,
} from "./seeds";
import { CREATE_TABLES_SQL } from "./ddl";

const TABLES_TO_RESET = [
  "customer_ledger",
  "currency_denominations",
  "order_items",
  "orders",
  "products",
  "categories",
  "registers",
  "tax_rules",
  "payment_methods",
  "keyboard_shortcuts",
  "stock_locations",
  "backup_configurations",
  "setup_progress",
  "setup_steps",
  "store_settings",
  "users",
  "customers",
  "currencies",
  "countries",
  "industry_templates",
  "audit_logs",
];

async function runMigration() {
  console.log("Applying complete PostgreSQL UUID schema migration...");
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // 1. Ensure pgcrypto extension for gen_random_uuid()
    await client.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');

    // 2. Drop legacy tables if resetting
    for (const tbl of TABLES_TO_RESET) {
      await client.query(`DROP TABLE IF EXISTS "${tbl}" CASCADE;`);
    }

    // 3. Create all tables with native PostgreSQL UUID primary keys
    await client.query(CREATE_TABLES_SQL);

    // 4. Seed Currencies
    for (const c of INITIAL_CURRENCIES) {
      await client.query(
        `INSERT INTO currencies (code, name, symbol, symbol_placement, decimal_places, is_default, is_enabled)
         VALUES ($1, $2, $3, $4, $5, $6, true) ON CONFLICT (code) DO NOTHING`,
        [c.code, c.name, c.symbol, c.symbolPlacement, c.decimalPlaces, c.isDefault || false]
      );
    }

    // 5. Seed Countries
    for (const country of INITIAL_COUNTRIES) {
      await client.query(
        `INSERT INTO countries (iso_code, name, phone_code, default_currency_code)
         VALUES ($1, $2, $3, $4) ON CONFLICT (iso_code) DO NOTHING`,
        [country.isoCode, country.name, country.phoneCode, country.defaultCurrencyCode]
      );
    }

    // 6. Seed Payment Methods (with Google Material Symbol icon names & rules)
    for (const pm of INITIAL_PAYMENT_METHODS) {
      await client.query(
        `INSERT INTO payment_methods (code, display_name, icon, is_enabled, allows_change, requires_reference, requires_customer_reference, display_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (code) DO NOTHING`,
        [pm.code, pm.displayName, pm.icon, pm.isEnabled, pm.allowsChange, pm.requiresReference, pm.requiresCustomerReference, pm.displayOrder]
      );
    }

    // 7. Seed Currency Quick Cash Denominations (Twenty CRM Model)
    for (const d of INITIAL_DENOMINATIONS) {
      await client.query(
        `INSERT INTO currency_denominations (currency_code, value, display_label, display_order, is_active)
         VALUES ($1, $2, $3, $4, true)`,
        [d.currencyCode, d.value, d.displayLabel, d.displayOrder]
      );
    }

    // 8. Seed Industry Templates (with Google Material Symbol icon names)
    for (const it of INITIAL_INDUSTRY_TEMPLATES) {
      await client.query(
        `INSERT INTO industry_templates (code, name, icon, description, starter_categories)
         VALUES ($1, $2, $3, $4, $5) ON CONFLICT (code) DO NOTHING`,
        [it.code, it.name, it.icon, it.description, JSON.stringify(it.starterCategories)]
      );
    }

    // 9. Seed Setup Steps Metadata
    for (const s of INITIAL_SETUP_STEPS) {
      await client.query(
        `INSERT INTO setup_steps (step_number, step_code, title, subtitle, icon, display_order, is_required)
         VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (step_number) DO NOTHING`,
        [s.stepNumber, s.stepCode, s.title, s.subtitle, s.icon, s.displayOrder, s.isRequired]
      );
    }

    await client.query("COMMIT");
    console.log("✓ All 16 PostgreSQL tables migrated to UUID primary keys!");
    console.log("✓ Seeded currencies, denominations, payment_methods, and industry_templates in PostgreSQL!");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Migration error:", err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();
