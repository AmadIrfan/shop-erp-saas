import { pgTable, uuid, text, timestamp, boolean, index } from "drizzle-orm/pg-core";
import { categories, products } from "./catalog";
import { customers, orders } from "./sales";
import { users } from "./users";
import { provenanceColumns } from "./provenance";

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
    performedByRole: text("performed_by_role"),
    performedByEmail: text("performed_by_email"),
    source: text("source").notNull().default("MANUAL"),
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
    performedById: uuid("performed_by_id").references(() => users.id, { onDelete: "set null" }),
    performedByName: text("performed_by_name").notNull().default("Admin"),
    performedByRole: text("performed_by_role"),
    source: text("source").notNull().default("MANUAL"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_category_activities_cat_created").on(table.categoryId, table.createdAt),
    index("idx_category_activities_action").on(table.actionType),
  ]
);

export type CategoryActivity = typeof categoryActivities.$inferSelect;
export type NewCategoryActivity = typeof categoryActivities.$inferInsert;

export const customerActivities = pgTable(
  "customer_activities",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    actionType: text("action_type").notNull(),
    fieldName: text("field_name"),
    oldValue: text("old_value"),
    newValue: text("new_value"),
    notes: text("notes"),
    performedById: uuid("performed_by_id").references(() => users.id, { onDelete: "set null" }),
    performedByName: text("performed_by_name").notNull().default("Admin"),
    performedByRole: text("performed_by_role"),
    performedByEmail: text("performed_by_email"),
    source: text("source").notNull().default("MANUAL"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_customer_activities_cust_created").on(table.customerId, table.createdAt),
    index("idx_customer_activities_action").on(table.actionType),
  ]
);

export type CustomerActivity = typeof customerActivities.$inferSelect;
export type NewCustomerActivity = typeof customerActivities.$inferInsert;

export const messageLogs = pgTable(
  "message_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
    orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null" }),
    channel: text("channel").notNull(),
    recipient: text("recipient").notNull(),
    subject: text("subject"),
    messageBody: text("message_body").notNull(),
    status: text("status").notNull().default("SENT"),
    externalId: text("external_id"),
    errorMessage: text("error_message"),
    sentById: uuid("sent_by_id").references(() => users.id, { onDelete: "set null" }),
    sentByName: text("sent_by_name").notNull().default("Admin"),
    sentByRole: text("sent_by_role"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_message_logs_customer_created").on(table.customerId, table.createdAt),
    index("idx_message_logs_channel").on(table.channel),
  ]
);

export type MessageLog = typeof messageLogs.$inferSelect;
export type NewMessageLog = typeof messageLogs.$inferInsert;

export const messageTemplates = pgTable(
  "message_templates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: text("code").notNull().unique(),
    name: text("name").notNull(),
    category: text("category").notNull().default("CUSTOM"),
    channel: text("channel").notNull().default("ALL"),
    subject: text("subject"),
    body: text("body").notNull(),
    isDefault: boolean("is_default").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    ...provenanceColumns,
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("idx_message_templates_cat_chan").on(table.category, table.channel)]
);

export type MessageTemplate = typeof messageTemplates.$inferSelect;
export type NewMessageTemplate = typeof messageTemplates.$inferInsert;

export const orderFulfillmentHistory = pgTable(
  "order_fulfillment_history",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    fromStatus: text("from_status"),
    toStatus: text("to_status").notNull(),
    performedById: uuid("performed_by_id").references(() => users.id, { onDelete: "set null" }),
    performedByName: text("performed_by_name").notNull().default("Admin"),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("idx_order_fulfillment_history_order").on(table.orderId, table.createdAt)]
);

export type OrderFulfillmentHistoryRecord = typeof orderFulfillmentHistory.$inferSelect;
