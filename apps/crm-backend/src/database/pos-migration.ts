import type { Client } from "pg";
import { ensurePurchasingTables } from "./purchasing-migration";

export async function ensurePosTablesAndColumns(client: Client): Promise<void> {
  await client.query(`
    ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "tax_number" text;
    ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "customer_type" text NOT NULL DEFAULT 'INDIVIDUAL';
    ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "payment_terms" text NOT NULL DEFAULT 'DUE_ON_RECEIPT';
    ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "shipping_address" text;
    CREATE TABLE IF NOT EXISTS "order_fulfillment_history" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
      "from_status" text,
      "to_status" text NOT NULL,
      "performed_by_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
      "performed_by_name" text NOT NULL DEFAULT 'Admin',
      "notes" text,
      "created_at" timestamp DEFAULT now() NOT NULL
    );
    CREATE INDEX IF NOT EXISTS "idx_order_fulfillment_history_order" ON "order_fulfillment_history" ("order_id", "created_at");
    CREATE TABLE IF NOT EXISTS "sales_returns" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "return_number" text NOT NULL UNIQUE,
      "original_order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
      "customer_id" uuid REFERENCES "customers"("id") ON DELETE SET NULL,
      "store_location_id" uuid REFERENCES "stock_locations"("id") ON DELETE SET NULL,
      "refund_method" text NOT NULL DEFAULT 'CASH',
      "total_refund" numeric(10, 2) NOT NULL,
      "reason" text,
      "performed_by_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
      "performed_by_name" text NOT NULL DEFAULT 'Admin',
      "created_at" timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "sales_return_items" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "return_id" uuid NOT NULL REFERENCES "sales_returns"("id") ON DELETE CASCADE,
      "order_item_id" uuid REFERENCES "order_items"("id") ON DELETE SET NULL,
      "product_id" uuid REFERENCES "products"("id") ON DELETE SET NULL,
      "product_name" text NOT NULL,
      "quantity" numeric(10, 3) NOT NULL,
      "unit_price" numeric(10, 2) NOT NULL,
      "line_refund" numeric(10, 2) NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL
    );
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "invoice_number_format" text NOT NULL DEFAULT 'SERIAL';
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "customer_uniqueness_rule" text NOT NULL DEFAULT 'PHONE_OR_CNIC';
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "default_country_code" text NOT NULL DEFAULT 'PK';
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "smtp_host" text;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "smtp_port" integer DEFAULT 587;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "smtp_user" text;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "smtp_from" text;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "sms_gateway_url" text;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "default_print_format" text NOT NULL DEFAULT 'THERMAL_80MM';
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "invoice_code_type" text NOT NULL DEFAULT 'QR_CODE';
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "print_copies" integer NOT NULL DEFAULT 1;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "show_store_phone" boolean NOT NULL DEFAULT true;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "show_tax_number" boolean NOT NULL DEFAULT true;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "show_cashier_name" boolean NOT NULL DEFAULT true;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "show_invoice_notes" boolean NOT NULL DEFAULT true;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "auto_print_receipt" boolean NOT NULL DEFAULT false;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "barcode_prefix" text;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "barcode_suffix" text NOT NULL DEFAULT 'ENTER';
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "thermal_printer_name" text;
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "thermal_paper_width" text NOT NULL DEFAULT '80mm';
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "a4_printer_name" text;
    ALTER TABLE "store_settings" DROP COLUMN IF EXISTS "smtp_pass";
    ALTER TABLE "store_settings" DROP COLUMN IF EXISTS "sms_gateway_api_key";

    CREATE TABLE IF NOT EXISTS "email_accounts" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "label" text NOT NULL,
      "provider" text NOT NULL DEFAULT 'GOOGLE_SMTP',
      "email_address" text NOT NULL,
      "smtp_host" text NOT NULL DEFAULT 'smtp.gmail.com',
      "smtp_port" integer NOT NULL DEFAULT 587,
      "imap_host" text,
      "imap_port" integer DEFAULT 993,
      "env_password_key" text NOT NULL DEFAULT 'SMTP_PASS',
      "is_default" boolean NOT NULL DEFAULT false,
      "is_enabled" boolean NOT NULL DEFAULT true,
      "is_active" boolean NOT NULL DEFAULT true,
      "created_at" timestamp NOT NULL DEFAULT now(),
      "updated_at" timestamp NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS "customer_activities" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "customer_id" uuid NOT NULL REFERENCES "customers"("id") ON DELETE CASCADE,
      "action_type" text NOT NULL,
      "field_name" text,
      "old_value" text,
      "new_value" text,
      "notes" text,
      "performed_by_name" text NOT NULL DEFAULT 'System',
      "performed_by_email" text,
      "created_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "idx_customer_activities_cust_created" ON "customer_activities"("customer_id", "created_at");

    CREATE TABLE IF NOT EXISTS "message_logs" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "customer_id" uuid REFERENCES "customers"("id") ON DELETE SET NULL,
      "order_id" uuid REFERENCES "orders"("id") ON DELETE SET NULL,
      "channel" text NOT NULL,
      "recipient" text NOT NULL,
      "subject" text,
      "message_body" text NOT NULL,
      "status" text NOT NULL DEFAULT 'SENT',
      "external_id" text,
      "error_message" text,
      "sent_by_name" text NOT NULL DEFAULT 'Staff',
      "created_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "idx_message_logs_customer_created" ON "message_logs"("customer_id", "created_at");

    ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "image_url" text;
    ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "whatsapp_number" text;
    ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "secondary_phones" jsonb DEFAULT '[]'::jsonb;
    ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "secondary_emails" jsonb DEFAULT '[]'::jsonb;
    ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "address" text;

    ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "draft_title" text;
    ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "cashier_name" text;
    ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "store_location_id" uuid REFERENCES "stock_locations"("id") ON DELETE SET NULL;
    ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "amount_tendered" numeric(10, 2) NOT NULL DEFAULT '0.00';
    ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "change_given" numeric(10, 2) NOT NULL DEFAULT '0.00';
    ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "payment_status" text NOT NULL DEFAULT 'PAID';
    ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "fulfillment_status" text NOT NULL DEFAULT 'TO_COLLECT';
    ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "collected_by_name" text;
    ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "collected_at" timestamp;
    ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "delivered_at" timestamp;
    ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "paid_amount" numeric(10, 2) NOT NULL DEFAULT '0.00';
    ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "balance_due" numeric(10, 2) NOT NULL DEFAULT '0.00';

    ALTER TABLE "order_items" ALTER COLUMN "quantity" TYPE numeric(10, 3) USING "quantity"::numeric;
    ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "unit_type" text NOT NULL DEFAULT 'PRIMARY';
    ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "unit_symbol" text NOT NULL DEFAULT 'pcs';
    ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "tax_amount" numeric(10, 2) NOT NULL DEFAULT '0.00';
    ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "is_collected" boolean NOT NULL DEFAULT false;

    CREATE TABLE IF NOT EXISTS "order_payments" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
      "payment_method_code" text NOT NULL,
      "amount" numeric(10, 2) NOT NULL,
      "reference" text,
      "collected_by_name" text,
      "notes" text,
      "created_at" timestamp NOT NULL DEFAULT now()
    );
    ALTER TABLE "order_payments" ADD COLUMN IF NOT EXISTS "collected_by_name" text;
    ALTER TABLE "order_payments" ADD COLUMN IF NOT EXISTS "notes" text;
    CREATE INDEX IF NOT EXISTS "idx_order_payments_order" ON "order_payments"("order_id");

    UPDATE "orders" SET "paid_amount" = "total", "balance_due" = '0.00' WHERE "payment_status" = 'PAID' AND "paid_amount" = '0.00' AND "total" <> '0.00';
    UPDATE "orders" SET "balance_due" = "total" WHERE "payment_status" = 'UNPAID' AND "balance_due" = '0.00' AND "total" <> '0.00' AND "status" <> 'HOLD' AND "status" <> 'VOID';

    CREATE UNIQUE INDEX IF NOT EXISTS "idx_customers_phone_unique" ON "customers"("phone") WHERE "phone" IS NOT NULL AND "phone" <> '' AND "is_active" = true;
    CREATE UNIQUE INDEX IF NOT EXISTS "idx_customers_cnic_unique" ON "customers"("cnic") WHERE "cnic" IS NOT NULL AND "cnic" <> '' AND "is_active" = true;

    UPDATE "payment_methods" SET "display_name" = 'Customer Credit' WHERE "code" = 'STORE_CREDIT' AND "display_name" ILIKE '%khata%';
    UPDATE "stock_locations" SET "name" = REPLACE("name", 'Godown', 'Warehouse') WHERE "name" ILIKE '%godown%';
    UPDATE "dashboard_tiles" SET "title" = 'Customers', "subtitle" = 'Directory & Linked Invoices', "icon" = 'group', "route" = '/customers', "metric_key" = 'totalCustomers', "badge_type" = 'counter', "is_active" = true WHERE "tile_code" = 'khata';

    CREATE TABLE IF NOT EXISTS "report_schedules" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "is_enabled" boolean NOT NULL DEFAULT false,
      "frequency" text NOT NULL DEFAULT 'DAILY',
      "send_time" text NOT NULL DEFAULT '21:00',
      "channel" text NOT NULL DEFAULT 'WHATSAPP',
      "recipient_phone" text,
      "recipient_email" text,
      "include_top_products" boolean NOT NULL DEFAULT true,
      "include_payment_breakdown" boolean NOT NULL DEFAULT true,
      "last_sent_at" timestamp,
      "last_status" text,
      "last_error" text,
      "created_at" timestamp NOT NULL DEFAULT now(),
      "updated_at" timestamp NOT NULL DEFAULT now()
    );
  `);
  await ensurePurchasingTables(client);
}
