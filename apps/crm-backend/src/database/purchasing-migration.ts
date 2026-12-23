import type { Client } from "pg";

export async function ensurePurchasingTables(client: Client): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS "suppliers" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "name" text NOT NULL,
      "company" text,
      "phone" text,
      "email" text,
      "tax_number" text,
      "address" text,
      "current_payable" numeric(12, 2) NOT NULL DEFAULT '0.00',
      "notes" text,
      "is_active" boolean NOT NULL DEFAULT true,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "purchase_orders" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "po_number" text NOT NULL UNIQUE,
      "supplier_id" uuid NOT NULL REFERENCES "suppliers"("id") ON DELETE CASCADE,
      "store_location_id" uuid REFERENCES "stock_locations"("id") ON DELETE SET NULL,
      "status" text NOT NULL DEFAULT 'ORDERED',
      "total" numeric(12, 2) NOT NULL DEFAULT '0.00',
      "paid_amount" numeric(12, 2) NOT NULL DEFAULT '0.00',
      "balance_due" numeric(12, 2) NOT NULL DEFAULT '0.00',
      "notes" text,
      "created_by_name" text NOT NULL DEFAULT 'Admin',
      "is_active" boolean NOT NULL DEFAULT true,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "purchase_order_items" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "purchase_order_id" uuid NOT NULL REFERENCES "purchase_orders"("id") ON DELETE CASCADE,
      "product_id" uuid NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
      "product_name" text NOT NULL,
      "ordered_qty" numeric(10, 3) NOT NULL,
      "received_qty" numeric(10, 3) NOT NULL DEFAULT '0.000',
      "unit_cost" numeric(10, 2) NOT NULL,
      "line_total" numeric(12, 2) NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "supplier_ledger" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "supplier_id" uuid NOT NULL REFERENCES "suppliers"("id") ON DELETE CASCADE,
      "purchase_order_id" uuid REFERENCES "purchase_orders"("id") ON DELETE SET NULL,
      "transaction_type" text NOT NULL,
      "amount" numeric(12, 2) NOT NULL,
      "running_payable" numeric(12, 2) NOT NULL,
      "payment_method" text,
      "notes" text,
      "created_at" timestamp DEFAULT now() NOT NULL
    );
  `);
}
