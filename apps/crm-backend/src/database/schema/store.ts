import {
  pgTable,
  uuid,
  text,
  timestamp,
  numeric,
  boolean,
  integer,
  jsonb,
} from "drizzle-orm/pg-core";

// ==========================================
// 1. STORE & SYSTEM SETTINGS
// ==========================================
export const storeSettings = pgTable("store_settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  storeName: text("store_name").notNull(),
  appName: text("app_name").notNull().default("Shop POS"),
  appIcon: text("app_icon").notNull().default("storefront"),
  branchCode: text("branch_code").notNull().default("MAIN-01"),
  industryType: text("industry_type").notNull().default("RETAIL"),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  taxRegistrationNumber: text("tax_reg_number"),
  currencyCode: text("currency_code").notNull().default("USD"),
  currencySymbol: text("currency_symbol").notNull().default("$"),
  symbolPlacement: text("symbol_placement").notNull().default("PREFIX"),
  decimalPlaces: integer("decimal_places").notNull().default(2),
  receiptHeader: text("receipt_header"),
  receiptFooter: text("receipt_footer"),
  invoiceNumberFormat: text("invoice_number_format").notNull().default("SERIAL"),
  customerUniquenessRule: text("customer_uniqueness_rule").notNull().default("PHONE_OR_CNIC"),
  defaultCountryCode: text("default_country_code").notNull().default("PK"),
  smtpHost: text("smtp_host"),
  smtpPort: integer("smtp_port").default(587),
  smtpUser: text("smtp_user"),
  smtpFrom: text("smtp_from"),
  smsGatewayUrl: text("sms_gateway_url"),
  defaultPrintFormat: text("default_print_format").notNull().default("THERMAL_80MM"),
  invoiceCodeType: text("invoice_code_type").notNull().default("QR_CODE"),
  printCopies: integer("print_copies").notNull().default(1),
  showStorePhone: boolean("show_store_phone").notNull().default(true),
  showTaxNumber: boolean("show_tax_number").notNull().default(true),
  showCashierName: boolean("show_cashier_name").notNull().default(true),
  showInvoiceNotes: boolean("show_invoice_notes").notNull().default(true),
  autoPrintReceipt: boolean("auto_print_receipt").notNull().default(false),
  barcodePrefix: text("barcode_prefix"),
  barcodeSuffix: text("barcode_suffix").notNull().default("ENTER"),
  thermalPrinterName: text("thermal_printer_name"),
  thermalPaperWidth: text("thermal_paper_width").notNull().default("80mm"),
  a4PrinterName: text("a4_printer_name"),
  isInitialized: boolean("is_initialized").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type StoreSettings = typeof storeSettings.$inferSelect;
export type NewStoreSettings = typeof storeSettings.$inferInsert;

// ==========================================
// 2. TAX RULES
// ==========================================
export const taxRules = pgTable("tax_rules", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  rate: numeric("rate", { precision: 5, scale: 2 }).notNull().default("0.00"),
  isInclusive: boolean("is_inclusive").notNull().default(false),
  isDefault: boolean("is_default").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type TaxRule = typeof taxRules.$inferSelect;
export type NewTaxRule = typeof taxRules.$inferInsert;

// ==========================================
// 3. PAYMENT METHODS REGISTRY (Google Icons)
// ==========================================
export const paymentMethods = pgTable("payment_methods", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull().unique(),
  displayName: text("display_name").notNull(),
  icon: text("icon").notNull().default("payments"),
  isEnabled: boolean("is_enabled").notNull().default(true),
  allowsChange: boolean("allows_change").notNull().default(false),
  requiresReference: boolean("requires_reference").notNull().default(false),
  requiresCustomerReference: boolean("requires_customer_reference").notNull().default(false),
  surchargePercentage: numeric("surcharge_percentage", { precision: 5, scale: 2 }).default("0.00"),
  minTransactionAmount: numeric("min_transaction_amount", { precision: 12, scale: 2 }).default("0.00"),
  displayOrder: integer("display_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type PaymentMethod = typeof paymentMethods.$inferSelect;
export type NewPaymentMethod = typeof paymentMethods.$inferInsert;

// ==========================================
// 4. POS REGISTERS / TERMINALS
// ==========================================
export const registers = pgTable("registers", {
  id: uuid("id").defaultRandom().primaryKey(),
  registerCode: text("register_code").notNull().unique(),
  name: text("name").notNull(),
  status: text("status").notNull().default("ACTIVE"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Register = typeof registers.$inferSelect;
export type NewRegister = typeof registers.$inferInsert;

// ==========================================
// 5. CURRENCIES REGISTRY
// ==========================================
export const currencies = pgTable("currencies", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  symbol: text("symbol").notNull(),
  symbolPlacement: text("symbol_placement").notNull().default("PREFIX"),
  decimalPlaces: integer("decimal_places").notNull().default(2),
  isDefault: boolean("is_default").notNull().default(false),
  isEnabled: boolean("is_enabled").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Currency = typeof currencies.$inferSelect;
export type NewCurrency = typeof currencies.$inferInsert;

// ==========================================
// 5B. CURRENCY QUICK CASH DENOMINATIONS (Twenty CRM Model)
// ==========================================
export const currencyDenominations = pgTable("currency_denominations", {
  id: uuid("id").defaultRandom().primaryKey(),
  currencyCode: text("currency_code")
    .notNull()
    .references(() => currencies.code, { onDelete: "cascade" }),
  value: numeric("value", { precision: 12, scale: 2 }).notNull(),
  displayLabel: text("display_label").notNull(),
  displayOrder: integer("display_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type CurrencyDenomination = typeof currencyDenominations.$inferSelect;
export type NewCurrencyDenomination = typeof currencyDenominations.$inferInsert;

// ==========================================
// 6. COUNTRIES & REGIONS REGISTRY
// ==========================================
export const countries = pgTable("countries", {
  id: uuid("id").defaultRandom().primaryKey(),
  isoCode: text("iso_code").notNull().unique(),
  name: text("name").notNull(),
  phoneCode: text("phone_code").notNull(),
  defaultCurrencyCode: text("default_currency_code").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Country = typeof countries.$inferSelect;
export type NewCountry = typeof countries.$inferInsert;

// ==========================================
// 7. INDUSTRY TEMPLATES (Google Icons)
// ==========================================
export const industryTemplates = pgTable("industry_templates", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  icon: text("icon").notNull().default("store"),
  description: text("description").notNull(),
  starterCategories: jsonb("starter_categories").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type IndustryTemplate = typeof industryTemplates.$inferSelect;
export type NewIndustryTemplate = typeof industryTemplates.$inferInsert;
