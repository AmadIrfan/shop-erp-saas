import type { Client } from "pg";

export async function ensurePosTablesAndColumns(client: Client): Promise<void> {
  await client.query(`
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "invoice_number_format" text NOT NULL DEFAULT 'SERIAL';
    ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "customer_uniqueness_rule" text NOT NULL DEFAULT 'PHONE_OR_CNIC';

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
      "created_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "idx_order_payments_order" ON "order_payments"("order_id");

    CREATE UNIQUE INDEX IF NOT EXISTS "idx_customers_phone_unique" ON "customers"("phone") WHERE "phone" IS NOT NULL AND "phone" <> '' AND "is_active" = true;
    CREATE UNIQUE INDEX IF NOT EXISTS "idx_customers_cnic_unique" ON "customers"("cnic") WHERE "cnic" IS NOT NULL AND "cnic" <> '' AND "is_active" = true;

    UPDATE "payment_methods" SET "display_name" = 'Customer Credit' WHERE "code" = 'STORE_CREDIT' AND "display_name" ILIKE '%khata%';
    UPDATE "stock_locations" SET "name" = REPLACE("name", 'Godown', 'Warehouse') WHERE "name" ILIKE '%godown%';
    UPDATE "dashboard_tiles" SET "title" = 'Customer Credit', "subtitle" = 'Credit Accounts & Balances' WHERE "tile_code" = 'khata' AND ("title" ILIKE '%khata%' OR "subtitle" ILIKE '%udhaar%');
  `);
}
