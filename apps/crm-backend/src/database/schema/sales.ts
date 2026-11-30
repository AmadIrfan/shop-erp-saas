import {
  pgTable,
  uuid,
  text,
  timestamp,
  numeric,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { registers } from "./store";
import { products } from "./catalog";

// ==========================================
// 1. CUSTOMERS CRM (UUID)
// ==========================================
export const customers = pgTable("customers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  cnic: text("cnic"),
  tier: text("tier").notNull().default("Regular"),
  loyaltyPoints: integer("loyalty_points").notNull().default(0),
  creditLimit: numeric("credit_limit", { precision: 12, scale: 2 }).default("0.00"),
  currentBalance: numeric("current_balance", { precision: 12, scale: 2 }).default("0.00"),
  allowCredit: boolean("allow_credit").default(false),
  notes: text("notes"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Customer = typeof customers.$inferSelect;
export type NewCustomer = typeof customers.$inferInsert;

// ==========================================
// 1B. CUSTOMER KHATA (UDHAAR) LEDGER (UUID)
// ==========================================
export const customerLedger = pgTable("customer_ledger", {
  id: uuid("id").defaultRandom().primaryKey(),
  customerId: uuid("customer_id")
    .notNull()
    .references(() => customers.id, { onDelete: "cascade" }),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "set null" }),
  transactionType: text("transaction_type").notNull(), // 'DEBIT' (sale on credit), 'CREDIT' (payment received)
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  runningBalance: numeric("running_balance", { precision: 12, scale: 2 }).notNull(),
  paymentMethod: text("payment_method").default("CASH"),
  notes: text("notes"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type CustomerLedger = typeof customerLedger.$inferSelect;
export type NewCustomerLedger = typeof customerLedger.$inferInsert;

// ==========================================
// 2. ORDERS & TRANSACTIONS (UUID)
// ==========================================
export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  customerId: uuid("customer_id").references(() => customers.id),
  cashierId: uuid("cashier_id").references(() => users.id),
  registerId: uuid("register_id").references(() => registers.id),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  tax: numeric("tax", { precision: 10, scale: 2 }).notNull().default("0.00"),
  discount: numeric("discount", { precision: 10, scale: 2 }).notNull().default("0.00"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("COMPLETED"),
  paymentMethod: text("payment_method").notNull().default("CASH"),
  notes: text("notes"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;

// ==========================================
// 3. ORDER ITEMS (UUID)
// ==========================================
export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id),
  productId: uuid("product_id").references(() => products.id),
  productName: text("product_name").notNull(),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  lineTotal: numeric("line_total", { precision: 10, scale: 2 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type NewOrderItem = typeof orderItems.$inferInsert;
