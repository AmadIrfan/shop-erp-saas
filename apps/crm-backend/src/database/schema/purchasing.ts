import { pgTable, uuid, text, numeric, boolean, timestamp } from "drizzle-orm/pg-core";
import { products } from "./catalog";
import { stockLocations } from "./locations";

export const suppliers = pgTable("suppliers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  company: text("company"),
  phone: text("phone"),
  email: text("email"),
  taxNumber: text("tax_number"),
  address: text("address"),
  currentPayable: numeric("current_payable", { precision: 12, scale: 2 }).notNull().default("0.00"),
  notes: text("notes"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const purchaseOrders = pgTable("purchase_orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  poNumber: text("po_number").notNull().unique(),
  supplierId: uuid("supplier_id").notNull().references(() => suppliers.id, { onDelete: "cascade" }),
  storeLocationId: uuid("store_location_id").references(() => stockLocations.id, { onDelete: "set null" }),
  status: text("status").notNull().default("ORDERED"),
  total: numeric("total", { precision: 12, scale: 2 }).notNull().default("0.00"),
  paidAmount: numeric("paid_amount", { precision: 12, scale: 2 }).notNull().default("0.00"),
  balanceDue: numeric("balance_due", { precision: 12, scale: 2 }).notNull().default("0.00"),
  notes: text("notes"),
  createdByName: text("created_by_name").notNull().default("Admin"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const purchaseOrderItems = pgTable("purchase_order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  purchaseOrderId: uuid("purchase_order_id").notNull().references(() => purchaseOrders.id, { onDelete: "cascade" }),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  productName: text("product_name").notNull(),
  orderedQty: numeric("ordered_qty", { precision: 10, scale: 3 }).notNull(),
  receivedQty: numeric("received_qty", { precision: 10, scale: 3 }).notNull().default("0.000"),
  unitCost: numeric("unit_cost", { precision: 10, scale: 2 }).notNull(),
  lineTotal: numeric("line_total", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const supplierLedger = pgTable("supplier_ledger", {
  id: uuid("id").defaultRandom().primaryKey(),
  supplierId: uuid("supplier_id").notNull().references(() => suppliers.id, { onDelete: "cascade" }),
  purchaseOrderId: uuid("purchase_order_id").references(() => purchaseOrders.id, { onDelete: "set null" }),
  transactionType: text("transaction_type").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  runningPayable: numeric("running_payable", { precision: 12, scale: 2 }).notNull(),
  paymentMethod: text("payment_method"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
