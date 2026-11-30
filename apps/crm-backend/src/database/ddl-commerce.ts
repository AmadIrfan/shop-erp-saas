// ==========================================
// COMMERCE, POS & AUDIT TABLES DDL
// ==========================================
export const COMMERCE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS "categories" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" text NOT NULL,
    "slug" text NOT NULL UNIQUE,
    "icon" text DEFAULT 'category',
    "description" text,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "products" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" text NOT NULL,
    "sku" text NOT NULL UNIQUE,
    "barcode" text,
    "category_id" uuid REFERENCES "categories"("id") ON DELETE SET NULL,
    "price" numeric(10, 2) NOT NULL,
    "cost_price" numeric(10, 2),
    "stock_quantity" integer NOT NULL DEFAULT 0,
    "min_stock_threshold" integer NOT NULL DEFAULT 5,
    "is_available" boolean NOT NULL DEFAULT true,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "customers" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" text NOT NULL,
    "email" text,
    "phone" text,
    "cnic" text,
    "tier" text NOT NULL DEFAULT 'Regular',
    "loyalty_points" integer NOT NULL DEFAULT 0,
    "credit_limit" numeric(12, 2) DEFAULT '0.00',
    "current_balance" numeric(12, 2) DEFAULT '0.00',
    "allow_credit" boolean DEFAULT false,
    "notes" text,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "orders" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "order_number" text NOT NULL UNIQUE,
    "customer_id" uuid REFERENCES "customers"("id") ON DELETE SET NULL,
    "cashier_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
    "register_id" uuid REFERENCES "registers"("id") ON DELETE SET NULL,
    "subtotal" numeric(10, 2) NOT NULL,
    "tax" numeric(10, 2) NOT NULL DEFAULT '0.00',
    "discount" numeric(10, 2) NOT NULL DEFAULT '0.00',
    "total" numeric(10, 2) NOT NULL,
    "status" text NOT NULL DEFAULT 'COMPLETED',
    "payment_method" text NOT NULL DEFAULT 'CASH',
    "notes" text,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "order_items" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
    "product_id" uuid REFERENCES "products"("id") ON DELETE SET NULL,
    "product_name" text NOT NULL,
    "quantity" integer NOT NULL DEFAULT 1,
    "unit_price" numeric(10, 2) NOT NULL,
    "line_total" numeric(10, 2) NOT NULL,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "customer_ledger" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "customer_id" uuid NOT NULL REFERENCES "customers"("id") ON DELETE CASCADE,
    "order_id" uuid REFERENCES "orders"("id") ON DELETE SET NULL,
    "transaction_type" text NOT NULL,
    "amount" numeric(12, 2) NOT NULL,
    "running_balance" numeric(12, 2) NOT NULL,
    "payment_method" text DEFAULT 'CASH',
    "notes" text,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "stock_locations" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "store_id" uuid REFERENCES "store_settings"("id") ON DELETE CASCADE,
    "code" text NOT NULL,
    "name" text NOT NULL,
    "type" text NOT NULL DEFAULT 'FRONT_DISPLAY',
    "is_default" boolean NOT NULL DEFAULT false,
    "description" text,
    "display_order" integer NOT NULL DEFAULT 0,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "keyboard_shortcuts" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "store_id" uuid REFERENCES "store_settings"("id") ON DELETE CASCADE,
    "action_code" text NOT NULL,
    "action_name" text NOT NULL,
    "key_combination" text NOT NULL,
    "category" text NOT NULL DEFAULT 'BILLING',
    "is_enabled" boolean NOT NULL DEFAULT true,
    "display_order" integer NOT NULL DEFAULT 0,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "backup_configurations" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "store_id" uuid REFERENCES "store_settings"("id") ON DELETE CASCADE,
    "backup_destination" text NOT NULL DEFAULT 'LOCAL_DISK',
    "destination_path" text NOT NULL DEFAULT './backups',
    "frequency" text NOT NULL DEFAULT 'DAILY',
    "backup_time" text NOT NULL DEFAULT '22:00',
    "retention_days" integer NOT NULL DEFAULT 30,
    "include_ledgers" boolean NOT NULL DEFAULT true,
    "include_sales_history" boolean NOT NULL DEFAULT true,
    "is_auto_backup_enabled" boolean NOT NULL DEFAULT true,
    "last_backup_at" timestamp,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "audit_logs" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "action" text NOT NULL,
    "category" text NOT NULL DEFAULT 'SYSTEM',
    "performed_by" text,
    "details" text,
    "ip_address" text,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "setup_steps" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "step_number" integer NOT NULL UNIQUE,
    "step_code" text NOT NULL UNIQUE,
    "title" text NOT NULL,
    "subtitle" text NOT NULL,
    "icon" text NOT NULL DEFAULT 'settings',
    "display_order" integer NOT NULL DEFAULT 0,
    "is_required" boolean NOT NULL DEFAULT true,
    "is_active" boolean NOT NULL DEFAULT true,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "setup_progress" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "draft_key" text NOT NULL DEFAULT 'default_setup_draft',
    "current_step" integer NOT NULL DEFAULT 1,
    "gateway_mode" text NOT NULL DEFAULT 'fresh',
    "form_data" jsonb NOT NULL,
    "completed_steps" jsonb NOT NULL DEFAULT '[]'::jsonb,
    "is_completed" boolean NOT NULL DEFAULT false,
    "is_active" boolean NOT NULL DEFAULT true,
    "last_saved_at" timestamp DEFAULT now() NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "user_preferences" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id" uuid REFERENCES "users"("id") ON DELETE CASCADE,
    "preference_key" text NOT NULL DEFAULT 'dashboard_tiles',
    "pinned_tile_ids" jsonb NOT NULL DEFAULT '[]'::jsonb,
    "updated_at" timestamp DEFAULT now() NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS "idx_user_preferences_key_user" ON "user_preferences"("user_id", "preference_key");
`;

