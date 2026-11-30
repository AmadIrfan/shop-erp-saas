import type { Client } from "pg";
import { INITIAL_UNITS_OF_MEASURE, INITIAL_HARDWARE_CATEGORIES } from "./seeds";

export async function ensureCatalogTablesAndSeeds(client: Client): Promise<void> {
  // 1. Units of Measure Table
  await client.query(`
    CREATE TABLE IF NOT EXISTS "units_of_measure" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "code" text NOT NULL UNIQUE,
      "name" text NOT NULL,
      "category" text NOT NULL,
      "symbol" text NOT NULL,
      "allow_decimal" boolean NOT NULL DEFAULT false,
      "base_unit_code" text,
      "conversion_factor" numeric(10, 4) DEFAULT '1.0000',
      "display_order" integer NOT NULL DEFAULT 0,
      "is_active" boolean NOT NULL DEFAULT true,
      "created_at" timestamp NOT NULL DEFAULT now(),
      "updated_at" timestamp NOT NULL DEFAULT now()
    );
  `);

  // 2. Categories hierarchy & Amazon-grade attributes
  await client.query(`
    ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "parent_id" uuid REFERENCES "categories"("id") ON DELETE CASCADE;
    ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "icon" text DEFAULT 'category';
    ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "display_order" integer NOT NULL DEFAULT 0;
    ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "color_badge" text DEFAULT '#4f46e5';
    ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "search_keywords" text[];
    ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "default_tax_rate" numeric(5, 2) DEFAULT '0';
    ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "default_markup_percent" numeric(5, 2) DEFAULT '20';
    ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "hs_code" text;
    ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "attribute_schema" jsonb;
    ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "is_deleted" boolean NOT NULL DEFAULT false;
    ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "deleted_at" timestamp;
  `);

  // 3. Products schema alignment (3NF)
  await client.query(`
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "primary_unit_id" uuid REFERENCES "units_of_measure"("id");
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "secondary_unit_id" uuid REFERENCES "units_of_measure"("id");
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "unit" text NOT NULL DEFAULT 'PCS';
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "subcategory_id" uuid REFERENCES "categories"("id");
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "brand" text;
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "description" text;
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "supplier_name" text;
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "tax_rate" numeric(5, 2) DEFAULT '0';
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "cost_price" numeric(10, 2);
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "min_stock_threshold" integer NOT NULL DEFAULT 5;
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "allow_loose_sale" boolean NOT NULL DEFAULT false;
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "pack_conversion_factor" numeric(10, 4);
    ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "loose_price" numeric(10, 2);
  `);

  // 3B. Product Images (3NF 1:N)
  await client.query(`
    CREATE TABLE IF NOT EXISTS "product_images" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "product_id" uuid NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
      "url" text NOT NULL,
      "alt" text,
      "is_primary" boolean NOT NULL DEFAULT false,
      "display_order" integer NOT NULL DEFAULT 0,
      "created_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "idx_product_images_product" ON "product_images"("product_id", "display_order");
  `);

  // 4. Product Specifications (1:1 Dimensions & Grades)
  await client.query(`
    CREATE TABLE IF NOT EXISTS "product_specifications" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "product_id" uuid NOT NULL UNIQUE REFERENCES "products"("id") ON DELETE CASCADE,
      "dimension_length" numeric(8, 2),
      "dimension_width" numeric(8, 2),
      "dimension_thickness" numeric(8, 2),
      "dimension_unit" text DEFAULT 'FT',
      "dimension_label" text,
      "density_or_grade" text,
      "color_or_finish" text,
      "created_at" timestamp NOT NULL DEFAULT now(),
      "updated_at" timestamp NOT NULL DEFAULT now()
    );
  `);

  // 4B. Product Measurements (3NF 1:N)
  await client.query(`
    CREATE TABLE IF NOT EXISTS "product_measurements" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "product_id" uuid NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
      "attribute" text NOT NULL,
      "value" text NOT NULL,
      "unit_code" text NOT NULL,
      "unit_symbol" text NOT NULL,
      "display_order" integer NOT NULL DEFAULT 0,
      "created_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "idx_product_measurements_product" ON "product_measurements"("product_id", "display_order");
  `);

  // 5. Product Location Stock (1:N Stock per Godown / Counter)
  await client.query(`
    CREATE TABLE IF NOT EXISTS "product_location_stock" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "product_id" uuid NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
      "location_id" uuid NOT NULL REFERENCES "stock_locations"("id") ON DELETE CASCADE,
      "quantity" integer NOT NULL DEFAULT 0,
      "updated_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "idx_product_location_unique" ON "product_location_stock"("product_id", "location_id");
  `);

  // 6. Product Activities & Field-by-Field Audit Trail (1:N)
  await client.query(`
    CREATE TABLE IF NOT EXISTS "product_activities" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "product_id" uuid NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
      "action_type" text NOT NULL,
      "field_name" text,
      "old_value" text,
      "new_value" text,
      "reason" text NOT NULL DEFAULT 'Manual update',
      "notes" text,
      "performed_by_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
      "performed_by_name" text NOT NULL,
      "performed_by_email" text,
      "created_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "idx_product_activities_product_created" ON "product_activities"("product_id", "created_at");
    CREATE INDEX IF NOT EXISTS "idx_product_activities_action" ON "product_activities"("action_type");
  `);

  // 7. Category Activities & Audit Trail (1:N)
  await client.query(`
    CREATE TABLE IF NOT EXISTS "category_activities" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "category_id" uuid NOT NULL REFERENCES "categories"("id") ON DELETE CASCADE,
      "action_type" text NOT NULL,
      "field_name" text,
      "old_value" text,
      "new_value" text,
      "description" text,
      "performed_by_name" text NOT NULL DEFAULT 'Admin',
      "created_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "idx_category_activities_cat_created" ON "category_activities"("category_id", "created_at");
    CREATE INDEX IF NOT EXISTS "idx_category_activities_action" ON "category_activities"("action_type");
  `);

  // 8. Category Many-to-Many Relationships (DAG Hierarchy)
  await client.query(`
    CREATE TABLE IF NOT EXISTS "category_relationships" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "parent_id" uuid NOT NULL REFERENCES "categories"("id") ON DELETE CASCADE,
      "child_id" uuid NOT NULL REFERENCES "categories"("id") ON DELETE CASCADE,
      "created_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "uniq_category_parent_child" ON "category_relationships"("parent_id", "child_id");
    CREATE INDEX IF NOT EXISTS "idx_cat_rel_parent" ON "category_relationships"("parent_id");
    CREATE INDEX IF NOT EXISTS "idx_cat_rel_child" ON "category_relationships"("child_id");
  `);

  // 9. Product Many-to-Many Categories
  await client.query(`
    CREATE TABLE IF NOT EXISTS "product_categories" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "product_id" uuid NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
      "category_id" uuid NOT NULL REFERENCES "categories"("id") ON DELETE CASCADE,
      "is_primary" boolean NOT NULL DEFAULT false,
      "created_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "uniq_product_category" ON "product_categories"("product_id", "category_id");
    CREATE INDEX IF NOT EXISTS "idx_prod_cat_product" ON "product_categories"("product_id");
    CREATE INDEX IF NOT EXISTS "idx_prod_cat_category" ON "product_categories"("category_id");
  `);

  // 7. Seed Baseline Units of Measure
  for (const u of INITIAL_UNITS_OF_MEASURE) {
    await client.query(
      `INSERT INTO units_of_measure (code, name, category, symbol, allow_decimal, base_unit_code, conversion_factor, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
       ON CONFLICT (code) DO UPDATE SET
         name = EXCLUDED.name, category = EXCLUDED.category, symbol = EXCLUDED.symbol,
         allow_decimal = EXCLUDED.allow_decimal, conversion_factor = EXCLUDED.conversion_factor, display_order = EXCLUDED.display_order`,
      [u.code, u.name, u.category, u.symbol, u.allowDecimal, u.baseUnitCode || null, u.conversionFactor, u.displayOrder]
    );
  }

  // 8. Seed Baseline Hardware Categories
  for (const cat of INITIAL_HARDWARE_CATEGORIES) {
    await client.query(
      `INSERT INTO categories (name, slug, icon, description, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5, true)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name, icon = EXCLUDED.icon, description = EXCLUDED.description, display_order = EXCLUDED.display_order`,
      [cat.name, cat.slug, cat.icon, cat.description, cat.displayOrder]
    );
  }
}

