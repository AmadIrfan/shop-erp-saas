import { pgTable, uuid, text, timestamp, index } from "drizzle-orm/pg-core";
import { categories, products } from "./catalog";
import { users } from "./users";

export const productActivities = pgTable(
  "product_activities",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    actionType: text("action_type").notNull(),
    fieldName: text("field_name"),
    oldValue: text("old_value"),
    newValue: text("new_value"),
    reason: text("reason").notNull().default("Manual update"),
    notes: text("notes"),
    performedById: uuid("performed_by_id").references(() => users.id, { onDelete: "set null" }),
    performedByName: text("performed_by_name").notNull(),
    performedByEmail: text("performed_by_email"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_product_activities_product_created").on(table.productId, table.createdAt),
    index("idx_product_activities_action").on(table.actionType),
  ]
);

export type ProductActivity = typeof productActivities.$inferSelect;
export type NewProductActivity = typeof productActivities.$inferInsert;

export const categoryActivities = pgTable(
  "category_activities",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    actionType: text("action_type").notNull(),
    fieldName: text("field_name"),
    oldValue: text("old_value"),
    newValue: text("new_value"),
    description: text("description"),
    performedByName: text("performed_by_name").notNull().default("Admin"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_category_activities_cat_created").on(table.categoryId, table.createdAt),
    index("idx_category_activities_action").on(table.actionType),
  ]
);

export type CategoryActivity = typeof categoryActivities.$inferSelect;
export type NewCategoryActivity = typeof categoryActivities.$inferInsert;
