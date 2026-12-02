import {
  pgTable,
  uuid,
  text,
  timestamp,
  numeric,
  boolean,
  integer,
  jsonb,
  index,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { unitsOfMeasure } from "./units";
import { provenanceColumns } from "./provenance";

// ==========================================
// 1. CATEGORIES & SUB-CATEGORIES (UUID)
// ==========================================
export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  parentId: uuid("parent_id").references((): AnyPgColumn => categories.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  icon: text("icon").default("category"),
  description: text("description"),
  colorBadge: text("color_badge").default("#4f46e5"),
  searchKeywords: text("search_keywords").array(),
  defaultTaxRate: numeric("default_tax_rate", { precision: 5, scale: 2 }).default("0"),
  defaultMarkupPercent: numeric("default_markup_percent", { precision: 5, scale: 2 }).default("20"),
  hsCode: text("hs_code"),
  attributeSchema: jsonb("attribute_schema"),
  displayOrder: integer("display_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  isDeleted: boolean("is_deleted").notNull().default(false),
  deletedAt: timestamp("deleted_at"),
  ...provenanceColumns,
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;

export interface ProductImageItem {
  id: string;
  url: string;
  alt?: string;
  isPrimary?: boolean;
}

// ==========================================
// 2. PRODUCTS & INVENTORY (UUID)
// ==========================================
export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  sku: text("sku").notNull().unique(),
  barcode: text("barcode"),
  description: text("description"),
  categoryId: uuid("category_id").references(() => categories.id),
  subcategoryId: uuid("subcategory_id").references(() => categories.id),
  primaryUnitId: uuid("primary_unit_id").references(() => unitsOfMeasure.id),
  secondaryUnitId: uuid("secondary_unit_id").references(() => unitsOfMeasure.id),
  unit: text("unit").notNull().default("PCS"),
  brand: text("brand"),
  supplierName: text("supplier_name"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  costPrice: numeric("cost_price", { precision: 10, scale: 2 }),
  taxRate: numeric("tax_rate", { precision: 5, scale: 2 }).default("0"),
  allowLooseSale: boolean("allow_loose_sale").notNull().default(false),
  packConversionFactor: numeric("pack_conversion_factor", { precision: 10, scale: 4 }),
  loosePrice: numeric("loose_price", { precision: 10, scale: 2 }),
  stockQuantity: integer("stock_quantity").notNull().default(0),
  minStockThreshold: integer("min_stock_threshold").notNull().default(5),
  isAvailable: boolean("is_available").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  ...provenanceColumns,
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

// ==========================================
// 2B. PRODUCT IMAGES (3NF 1:N)
// ==========================================
export const productImages = pgTable(
  "product_images",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: text("alt"),
    isPrimary: boolean("is_primary").notNull().default(false),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_product_images_product").on(table.productId, table.displayOrder),
  ]
);

export type ProductImageRow = typeof productImages.$inferSelect;
export type NewProductImageRow = typeof productImages.$inferInsert;

export interface ProductMeasurementItem {
  id: string;
  attribute: string; // e.g. 'Length', 'Width', 'Thickness', 'Weight', 'Volume', 'Pack Qty'
  value: string;     // numeric string e.g. '8', '500', '5'
  unitCode: string;  // e.g. 'FT', 'MM', 'CM', 'KG', 'G', 'LTR', 'PCS'
  unitSymbol: string;
}

// ==========================================
// 3. PRODUCT SPECIFICATIONS & DIMENSIONS (1:1)
// ==========================================
export const productSpecifications = pgTable("product_specifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id")
    .notNull()
    .unique()
    .references(() => products.id, { onDelete: "cascade" }),
  dimensionLength: numeric("dimension_length", { precision: 8, scale: 2 }),
  dimensionWidth: numeric("dimension_width", { precision: 8, scale: 2 }),
  dimensionThickness: numeric("dimension_thickness", { precision: 8, scale: 2 }),
  dimensionUnit: text("dimension_unit").default("FT"),
  dimensionLabel: text("dimension_label"),
  densityOrGrade: text("density_or_grade"),
  colorOrFinish: text("color_or_finish"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type ProductSpecification = typeof productSpecifications.$inferSelect;
export type NewProductSpecification = typeof productSpecifications.$inferInsert;

// ==========================================
// 3B. PRODUCT MEASUREMENTS (3NF 1:N)
// ==========================================
export const productMeasurements = pgTable(
  "product_measurements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    attribute: text("attribute").notNull(),
    value: text("value").notNull(),
    unitCode: text("unit_code").notNull(),
    unitSymbol: text("unit_symbol").notNull(),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_product_measurements_product").on(table.productId, table.displayOrder),
  ]
);

