import {
  pgTable,
  uuid,
  boolean,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { categories } from "./catalog";
import { products } from "./catalog";

// ==========================================
// 1. CATEGORY RELATIONSHIPS (N:M HIERARCHY)
// A subcategory can belong to multiple parent departments
// ==========================================
export const categoryRelationships = pgTable(
  "category_relationships",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    parentId: uuid("parent_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    childId: uuid("child_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uniq_category_parent_child").on(table.parentId, table.childId),
    index("idx_cat_rel_parent").on(table.parentId),
    index("idx_cat_rel_child").on(table.childId),
  ]
);

export type CategoryRelationship = typeof categoryRelationships.$inferSelect;
export type NewCategoryRelationship = typeof categoryRelationships.$inferInsert;

// ==========================================
// 2. PRODUCT CATEGORIES (N:M CATEGORIZATION)
// A product can belong to multiple categories and subcategories
// ==========================================
export const productCategories = pgTable(
  "product_categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    isPrimary: boolean("is_primary").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uniq_product_category").on(table.productId, table.categoryId),
    index("idx_prod_cat_product").on(table.productId),
    index("idx_prod_cat_category").on(table.categoryId),
  ]
);

export type ProductCategory = typeof productCategories.$inferSelect;
export type NewProductCategory = typeof productCategories.$inferInsert;

