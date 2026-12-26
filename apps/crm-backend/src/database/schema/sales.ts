import {
  pgTable,
  uuid,
  text,
  timestamp,
  numeric,
  integer,
  boolean,
  jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { registers } from "./store";
import { products } from "./catalog";
import { stockLocations } from "./locations";
import { provenanceColumns } from "./provenance";

// ==========================================
// 1. CUSTOMERS CRM (UUID)
// ==========================================
export const customers = pgTable("customers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  imageUrl: text("image_url"),
  email: text("email"),
  secondaryEmails: jsonb("secondary_emails").$type<string[]>().default([]),
  phone: text("phone"),
  secondaryPhones: jsonb("secondary_phones").$type<string[]>().default([]),
  whatsappNumber: text("whatsapp_number"),
  cnic: text("cnic"),
  taxNumber: text("tax_number"),
  customerType: text("customer_type").notNull().default("INDIVIDUAL"),
  tradeSpecialty: text("trade_specialty"),
  paymentTerms: text("payment_terms").notNull().default("DUE_ON_RECEIPT"),
  address: text("address"),
  shippingAddress: text("shipping_address"),
  tier: text("tier").notNull().default("Regular"),
  loyaltyPoints: integer("loyalty_points").notNull().default(0),
  creditLimit: numeric("credit_limit", { precision: 12, scale: 2 }).default("0.00"),
  currentBalance: numeric("current_balance", { precision: 12, scale: 2 }).default("0.00"),
  allowCredit: boolean("allow_credit").default(false),
  notes: text("notes"),
  isActive: boolean("is_active").notNull().default(true),
  ...provenanceColumns,
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Customer = typeof customers.$inferSelect;
export type NewCustomer = typeof customers.$inferInsert;

export const customerTradespeople = pgTable(
  "customer_tradespeople",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    tradespersonId: uuid("tradesperson_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    roleLabel: text("role_label"),
    notes: text("notes"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("uniq_customer_tradesperson").on(table.customerId, table.tradespersonId),
  ]
);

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
  tradespersonId: uuid("tradesperson_id").references(() => customers.id, { onDelete: "set null" }),
  cashierId: uuid("cashier_id").references(() => users.id),
  cashierName: text("cashier_name"),
  registerId: uuid("register_id").references(() => registers.id),
  storeLocationId: uuid("store_location_id").references(() => stockLocations.id),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  tax: numeric("tax", { precision: 10, scale: 2 }).notNull().default("0.00"),
  discount: numeric("discount", { precision: 10, scale: 2 }).notNull().default("0.00"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  paidAmount: numeric("paid_amount", { precision: 10, scale: 2 }).notNull().default("0.00"),
  balanceDue: numeric("balance_due", { precision: 10, scale: 2 }).notNull().default("0.00"),
  amountTendered: numeric("amount_tendered", { precision: 10, scale: 2 }).notNull().default("0.00"),
  changeGiven: numeric("change_given", { precision: 10, scale: 2 }).notNull().default("0.00"),
  status: text("status").notNull().default("COMPLETED"),
  paymentStatus: text("payment_status").notNull().default("PAID"),
  fulfillmentStatus: text("fulfillment_status").notNull().default("TO_COLLECT"),
  collectedByName: text("collected_by_name"),
  collectedAt: timestamp("collected_at"),
  deliveredAt: timestamp("delivered_at"),
  paymentMethod: text("payment_method").notNull().default("CASH"),
  draftTitle: text("draft_title"),
  notes: text("notes"),
  isActive: boolean("is_active").notNull().default(true),
  ...provenanceColumns,
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;

export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: uuid("product_id").references(() => products.id),
  productName: text("product_name").notNull(),
  quantity: numeric("quantity", { precision: 10, scale: 3 }).notNull().default("1"),
  unitType: text("unit_type").notNull().default("PRIMARY"),
  unitSymbol: text("unit_symbol").notNull().default("pcs"),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  taxAmount: numeric("tax_amount", { precision: 10, scale: 2 }).notNull().default("0.00"),
  lineTotal: numeric("line_total", { precision: 10, scale: 2 }).notNull(),
  isCollected: boolean("is_collected").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type NewOrderItem = typeof orderItems.$inferInsert;

export const orderPayments = pgTable("order_payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
  installmentNumber: integer("installment_number").notNull().default(1),
  paymentMethodCode: text("payment_method_code").notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  balanceAfter: numeric("balance_after", { precision: 10, scale: 2 }),
  reference: text("reference"),
  collectedByName: text("collected_by_name"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type OrderPayment = typeof orderPayments.$inferSelect;

export const salesReturns = pgTable("sales_returns", {
  id: uuid("id").defaultRandom().primaryKey(),
  returnNumber: text("return_number").notNull().unique(),
  originalOrderId: uuid("original_order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
  storeLocationId: uuid("store_location_id").references(() => stockLocations.id, { onDelete: "set null" }),
  refundMethod: text("refund_method").notNull().default("CASH"),
  totalRefund: numeric("total_refund", { precision: 10, scale: 2 }).notNull(),
  reason: text("reason"),
  performedById: uuid("performed_by_id").references(() => users.id, { onDelete: "set null" }),
  performedByName: text("performed_by_name").notNull().default("Admin"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const salesReturnItems = pgTable("sales_return_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  returnId: uuid("return_id").notNull().references(() => salesReturns.id, { onDelete: "cascade" }),
  orderItemId: uuid("order_item_id").references(() => orderItems.id, { onDelete: "set null" }),
  productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
  productName: text("product_name").notNull(),
  quantity: numeric("quantity", { precision: 10, scale: 3 }).notNull(),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  lineRefund: numeric("line_refund", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
