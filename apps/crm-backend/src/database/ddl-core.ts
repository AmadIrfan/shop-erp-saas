// ==========================================
// CORE SYSTEM & SETTINGS DDL
// ==========================================
export const CORE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS "store_settings" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "store_name" text NOT NULL,
    "app_name" text NOT NULL DEFAULT 'Shop POS',
    "app_icon" text NOT NULL DEFAULT 'storefront',
    "branch_code" text NOT NULL DEFAULT 'MAIN-01',
    "industry_type" text NOT NULL DEFAULT 'RETAIL',
    "phone" text,
    "email" text,
    "address" text,
    "tax_reg_number" text,
    "currency_code" text NOT NULL DEFAULT 'USD',
    "currency_symbol" text NOT NULL DEFAULT '$',
    "symbol_placement" text NOT NULL DEFAULT 'PREFIX',
    "decimal_places" integer NOT NULL DEFAULT 2,
    "receipt_header" text,
    "receipt_footer" text,
    "is_initialized" boolean NOT NULL DEFAULT false,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "tax_rules" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" text NOT NULL,
    "rate" numeric(5, 2) NOT NULL DEFAULT '0.00',
    "is_inclusive" boolean NOT NULL DEFAULT false,
    "is_default" boolean NOT NULL DEFAULT true,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "payment_methods" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "code" text NOT NULL UNIQUE,
    "display_name" text NOT NULL,
    "icon" text NOT NULL DEFAULT 'payments',
    "is_enabled" boolean NOT NULL DEFAULT true,
    "allows_change" boolean NOT NULL DEFAULT false,
    "requires_reference" boolean NOT NULL DEFAULT false,
    "requires_customer_reference" boolean NOT NULL DEFAULT false,
    "surcharge_percentage" numeric(5, 2) DEFAULT '0.00',
    "min_transaction_amount" numeric(12, 2) DEFAULT '0.00',
    "display_order" integer NOT NULL DEFAULT 0,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "registers" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "register_code" text NOT NULL UNIQUE,
    "name" text NOT NULL,
    "status" text NOT NULL DEFAULT 'ACTIVE',
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "currencies" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "code" text NOT NULL UNIQUE,
    "name" text NOT NULL,
    "symbol" text NOT NULL,
    "symbol_placement" text NOT NULL DEFAULT 'PREFIX',
    "decimal_places" integer NOT NULL DEFAULT 2,
    "is_default" boolean NOT NULL DEFAULT false,
    "is_enabled" boolean NOT NULL DEFAULT true,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "currency_denominations" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "currency_code" text NOT NULL REFERENCES "currencies"("code") ON DELETE CASCADE,
    "value" numeric(12, 2) NOT NULL,
    "display_label" text NOT NULL,
    "display_order" integer NOT NULL DEFAULT 0,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "countries" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "iso_code" text NOT NULL UNIQUE,
    "name" text NOT NULL,
    "phone_code" text NOT NULL,
    "default_currency_code" text NOT NULL,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "users" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" text NOT NULL,
    "email" text NOT NULL UNIQUE,
    "password_hash" text,
    "pin_code" text,
    "role" text NOT NULL DEFAULT 'CASHIER',
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "industry_templates" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "code" text NOT NULL UNIQUE,
    "name" text NOT NULL,
    "icon" text NOT NULL DEFAULT 'store',
    "description" text NOT NULL,
    "starter_categories" jsonb NOT NULL,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );
`;

