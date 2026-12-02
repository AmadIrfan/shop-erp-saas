import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { storeSettings } from "./store";
import { products } from "./catalog";
import { provenanceColumns } from "./provenance";

// ==========================================
// 1. INVENTORY STOCK LOCATIONS
// ==========================================
export const stockLocations = pgTable(
  "stock_locations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    storeId: uuid("store_id").references(() => storeSettings.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    name: text("name").notNull(),
    type: text("type").notNull().default("FRONT_DISPLAY"),
    isDefault: boolean("is_default").notNull().default(false),
    description: text("description"),
    displayOrder: integer("display_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    ...provenanceColumns,
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_stock_locations_store_default").on(table.storeId, table.isDefault),
  ]
);

export type StockLocation = typeof stockLocations.$inferSelect;
export type NewStockLocation = typeof stockLocations.$inferInsert;

// ==========================================
// 2. PRODUCT STOCK PER LOCATION (1:N)
// ==========================================
export const productLocationStock = pgTable(
  "product_location_stock",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    locationId: uuid("location_id")
      .notNull()
      .references(() => stockLocations.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(0),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("idx_product_location_unique").on(table.productId, table.locationId),
  ]
);

export type ProductLocationStock = typeof productLocationStock.$inferSelect;
export type NewProductLocationStock = typeof productLocationStock.$inferInsert;
