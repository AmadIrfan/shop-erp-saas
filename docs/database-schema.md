# 🗄️ Local PostgreSQL Database Schema Reference

The database resides directly inside the backend API service (`apps/crm-backend/src/database/`), powering the store instance with 21 tables defined across modular schema files in `apps/crm-backend/src/database/schema/`, adopting the **Twenty CRM metadata-driven architecture** with native PostgreSQL UUIDs and Drizzle ORM.

---

## 🔑 Key Architectural Decisions
1. **Self-Healing Auto-Provisioning (`auto-migrate.ts`)**: On first run or request, automatically checks if the PostgreSQL database (`shop_crm`) exists. If missing, it connects to the default `postgres` maintenance database, runs `CREATE DATABASE "shop_crm"`, applies DDL (`CREATE_TABLES_SQL`), and pre-seeds initial metadata with zero user intervention required.
2. **PostgreSQL Native UUIDs**: All primary and foreign keys use `uuid("id").defaultRandom().primaryKey()` (`gen_random_uuid()`). This avoids integer sequence collisions when synchronizing across multiple offline cashier terminals.
3. **Universal Timestamps (`created_at`, `updated_at`)**: Every table in the system features non-null `created_at` and `updated_at` timestamps with automatic `now()` defaults.
4. **Universal Soft Delete (`is_active`)**: All entities feature an `is_active boolean NOT NULL DEFAULT true` column. Hard deletes (`DELETE FROM ...`) are strictly prohibited in standard operations; records are non-destructively archived by setting `is_active = false` and updating `updated_at`.
5. **Dynamic Setup Steps & Draft Progress**: Onboarding steps are persisted in `setup_steps`, and intermediate form drafts are saved in `setup_progress` for 1-click crash resume.
6. **Separation of Existence vs. Operational State**: `is_active` represents record lifecycle/existence (active vs soft-deleted), while `is_enabled` (e.g. payment tenders, hotkeys) or `is_available` (e.g. inventory products) manage business on/off toggles without archiving.
7. **Strict Icon Mapping**: Icons are stored as clean string names (e.g. `"payments"`, `"credit_card"`, `"checkroom"`, `"storefront"`) and rendered dynamically via `<DynamicIcon name={...} />` (`toIconName()`), while static `<GoogleIcon>` / `<AppIcon>` calls enforce `IconName` at compile time with no silent fallback icon.
8. **Resilient Local Indexing**: Compound indexes on foreign keys, action codes, step numbers, and timestamps accelerate real-time offline retail queries and POS lookup speeds.

---

## Entity Relational Overview (21 Tables)

| Entity | Primary Key | Key Attributes | Universal Columns | Purpose |
|---|---|---|---|---|
| **`store_settings`** | `id` (UUID) | `store_name`, `app_name`, `app_icon`, `branch_code`, `industry_type`, `currency_code`, `invoice_number_format`, `customer_uniqueness_rule`, `default_print_format`, `thermal_paper_width`, `barcode_suffix`, `sms_gateway_url`, `is_initialized` | `is_active`, `created_at`, `updated_at` | Central store, invoice/customer, print, device, and SMS parameters |
| **`email_accounts`** | `id` (UUID) | `label`, `provider` (`GOOGLE_SMTP`, `CUSTOM_SMTP`, `IMAP`), `email_address`, `smtp_host`, `smtp_port`, `imap_host`, `env_password_key`, `is_default`, `is_enabled` | `is_active`, `created_at`, `updated_at` | Multi-account email registry (passwords read strictly from `.env`) |
| **`setup_steps`** | `id` (UUID) | `step_number` (Unique), `step_code` (Unique), `title`, `subtitle`, `icon`, `display_order`, `is_required` | `is_active`, `created_at`, `updated_at` | Dynamic database-driven onboarding steps |
| **`setup_progress`** | `id` (UUID) | `draft_key`, `current_step`, `gateway_mode`, `form_data` (JSONB), `completed_steps` (JSONB), `is_completed` | `is_active`, `created_at`, `updated_at` | Intermediate form drafts & crash resume |
| **`stock_locations`** | `id` (UUID) | `store_id` (UUID FK), `code`, `name`, `type` (`MAIN_FLOOR`, `STORE_ROOM`, `COLD_STORAGE`, `WAREHOUSE`), `is_default` | `is_active`, `created_at`, `updated_at` | Physical inventory rooms/counters (min 1, unlimited) |
| **`keyboard_shortcuts`** | `id` (UUID) | `store_id` (UUID FK), `action_code`, `action_name`, `key_combination`, `category` (`BILLING`, `NAVIGATION`, `SYSTEM`), `is_enabled` | `is_active`, `created_at`, `updated_at` | Cashier POS hotkeys (Ctrl+S, F12, etc.) |
| **`backup_configurations`** | `id` (UUID) | `store_id` (UUID FK), `destination_type`, `custom_path`, `frequency`, `auto_backup_enabled`, `retention_days` | `is_active`, `created_at`, `updated_at` | Automated ledger & credit safety policies |
| **`currencies`** | `id` (UUID) | `code` (ISO 4217, Unique), `name`, `symbol`, `symbol_placement`, `decimal_places`, `is_default`, `is_enabled` | `is_active`, `created_at`, `updated_at` | Dynamic currency registry loaded from DB |
| **`currency_denominations`**| `id` (UUID) | `currency_code` (FK), `value`, `display_label`, `display_order` | `is_active`, `created_at`, `updated_at` | Quick cash buttons for checkout tenders |
| **`countries`** | `id` (UUID) | `iso_code` (Unique), `name`, `phone_code`, `default_currency_code` | `is_active`, `created_at`, `updated_at` | Regional country mapping for phone and currency |
| **`industry_templates`**| `id` (UUID) | `code` (Unique), `name`, `icon` (Google Icon), `description`, `starter_categories` (JSONB) | `is_active`, `created_at`, `updated_at` | Vertical templates (Retail, Grocery, Electronics, Pharmacy) |
| **`payment_methods`** | `id` (UUID) | `code` (Unique), `display_name`, `icon` (Google Icon), `is_enabled`, `requires_reference`, `display_order` | `is_active`, `created_at`, `updated_at` | Dynamic tenders (Cash, Card, QR, Wallet) |
| **`registers`** | `id` (UUID) | `register_code` (Unique), `name`, `status` | `is_active`, `created_at`, `updated_at` | Physical POS terminal devices |
| **`users`** | `id` (UUID) | `name`, `email` (Unique), `password_hash`, `pin_code`, `role` (`OWNER`, `MANAGER`, `CASHIER`) | `is_active`, `created_at`, `updated_at` | Staff authentication and authorization |
| **`tax_rules`** | `id` (UUID) | `name`, `rate` (numeric), `is_inclusive`, `is_default` | `is_active`, `created_at`, `updated_at` | Regional tax calculations (VAT, GST, Sales Tax) |
| **`categories`** | `id` (UUID) | `name`, `slug` (Unique), `description`, `icon` (Google Icon) | `is_active`, `created_at`, `updated_at` | Product catalog hierarchy |
| **`products`** | `id` (UUID) | `name`, `sku` (Unique), `barcode`, `category_id` (UUID FK), `primary_unit_id`, `secondary_unit_id`, `allow_loose_sale`, `pack_conversion_factor`, `loose_price`, `price`, `cost_price`, `stock_quantity` | `is_active`, `created_at`, `updated_at` | Inventory records, pack pricing, and loose/cut selling |
| **`product_specifications`** | `id` (UUID) | `product_id` (UUID FK), `dimension_length`, `dimension_width`, `dimension_thickness`, `dimension_unit`, `measurements` (JSONB) | `created_at`, `updated_at` | Optional dynamic measurements (length, width, weight, volume, pack qty) |
| **`user_preferences`** | `id` (UUID) | `user_id` (UUID FK), `preference_key`, `pinned_tile_ids` (JSONB) | `created_at`, `updated_at` | Per-user dashboard tile layout & preferences (`pinned_tiles`, `completed_tours`) |
| **`customers`** | `id` (UUID) | `name`, `image_url`, `email`, `secondary_emails` (JSONB), `phone` (Unique active), `secondary_phones` (JSONB), `whatsapp_number`, `cnic` (Unique active), `tax_number`, `customer_type`, `payment_terms`, `address`, `shipping_address`, `tier`, `notes` | `is_active`, `created_at`, `updated_at` | CRM profiles (1 customer links to many invoices) |
| **`customer_ledger`** | `id` (UUID) | `customer_id` (UUID FK), `order_id` (UUID FK), `transaction_type`, `amount`, `running_balance`, `payment_method` | `is_active`, `created_at`, `updated_at` | Customer Credit ledger history |
| **`orders`** | `id` (UUID) | `order_number` (10-digit Unique), `draft_title`, `customer_id` (UUID FK), `cashier_id` (UUID FK), `total`, `status` | `is_active`, `created_at`, `updated_at` | Sales transaction & draft invoice headers |
| **`order_items`** | `id` (UUID) | `order_id` (UUID FK), `product_id` (UUID FK), `product_name`, `quantity`, `unit_price`, `line_total` | `is_active`, `created_at`, `updated_at` | Line item details per transaction |
| **`audit_logs`** | `id` (UUID) | `category`, `action`, `performed_by`, `details` (JSONB), `ip_address` | `is_active`, `created_at`, `updated_at` | Immutable audit trail with batched buffer ingestion |
| **`suppliers`** | `id` (UUID) | `name`, `company`, `phone`, `email`, `tax_number`, `address`, `current_payable`, `notes` | `is_active`, `created_at`, `updated_at` | Vendor/supplier directory and running payable balance |
| **`purchase_orders`** | `id` (UUID) | `po_number`, `supplier_id` (UUID FK), `store_location_id` (UUID FK), `status`, `total`, `paid_amount`, `balance_due`, `created_by_name` | `is_active`, `created_at`, `updated_at` | Purchase orders (`ORDERED`, `PARTIAL_RECEIVED`, `RECEIVED`, `CANCELLED`) |
| **`purchase_order_items`** | `id` (UUID) | `purchase_order_id` (UUID FK), `product_id` (UUID FK), `product_name`, `ordered_qty`, `received_qty`, `unit_cost`, `line_total` | `created_at`, `updated_at` | Line-item order & receiving quantities per PO |
| **`supplier_ledger`** | `id` (UUID) | `supplier_id` (UUID FK), `purchase_order_id` (UUID FK), `transaction_type` (`BILL`, `PAYMENT`), `amount`, `running_payable`, `payment_method`, `notes` | `created_at`, `updated_at` | Chronological supplier payable bills and payments |

---

## Service Modules (`packages/db/src/`)

* **`auto-migrate.ts` (`ensureDatabaseAndTablesExist`)**: Autonomous bootstrapping engine creating `shop_crm` database, tables, and seed presets.
* **`setup-queries.ts`**: High-performance loaders for `setup_steps`, `setup_progress` auto-saving, and crash resume retrieval.
* **`setup.ts` (`initializeStore`)**: Single atomic PostgreSQL transaction initializing store settings, locations, shortcuts, backup config, admin credentials, register, tax rules, and initial audit logs.
* **`queries.ts`**: Active record queries with automatic `where(eq(table.isActive, true))` filtering, plus `softDeleteRecord<T>(table, id)`.
* **`config-queries.ts`**: Loaders for `stock_locations`, `keyboard_shortcuts`, and `backup_configurations`.
* **`product_images` (3NF 1:N)**: Stores product image URLs, `alt` text, `is_primary`, and `display_order` linked via `product_id` (replaces JSONB array).
* **`product_measurements` (3NF 1:N)**: Stores structured product measurements (`attribute`, `value`, `unit_code`, `unit_symbol`, `display_order`) linked via `product_id`.
* **`products` ERP Fields**: Includes `description`, `supplier_name`, and `tax_rate` alongside `sku`, `barcode`, `price`, `cost_price`, and `min_stock_threshold`.
* **`schema/activities.ts`**: `product_activities`, `category_activities`, `customer_activities` (field-level audit diffs, bulk status changes, unit migrations), and `message_logs` (WhatsApp, SMS, and Email dispatch audit trail).
* **`unit-operations.ts`**: `getAllUnitsWithCounts`, `saveUnitOfMeasure`, `toggleUnitStatus`, `migrateAndDeleteUnit`, and `bulkUpdateProductStatus`.
* **`pos-operations.ts` & `pos-queries.ts`**: Transactional `createPosOrder` (deducting `product_location_stock` & logging `SALE`, supporting `COMPLETED`, `PENDING_PAYMENT`, `HOLD`), `voidPosOrder`, `order_payments`, and `getPosMetadata`.
* **`pos-fulfillment.ts`**: `toggleOrderItemCollected`, `updateOrderFulfillmentStatus` (`TO_COLLECT` → `COLLECTING` → `READY_TO_DELIVER` → `DELIVERED` → `ARCHIVED`), `getOrderFulfillmentHistory` (backed by `order_fulfillment_history`), and `collectOrderPayment` (blocking `VOID` invoices).
* **`stock-operations.ts` & `reports-queries.ts`**: `getLowStockReport`, `restockProduct`, `transferStock`, and `getDailySalesReport` (aggregating `orders`, `order_payments`, `payment_methods`, cashiers, and top products for Z-Reports).
* **`schema/provenance.ts` & `provenance-migration.ts`**: Shared `created_by_id`, `created_by_name`, `created_by_role`, `created_via`, `updated_by_id`, `updated_by_name`, `updated_by_role` columns across core tables, plus `performed_by_id`, `performed_by_role`, and `source` on all audit/activity tables (`audit_logs`, `product_activities`, `category_activities`, `customer_activities`, `message_logs`).
* **`finance-config-queries.ts`**: CRUD and audit-logged configuration queries for `tax_rules`, `currencies` (syncing default currency to `store_settings`), and `payment_methods`.
* **`customer-ledger-operations.ts`**: `addCustomerPendingBill` (`DEBIT`), `recordCustomerPayment` (`CREDIT`), and `getCustomerLedgerEntries`, synchronized with `pos-operations.ts` and `pos-fulfillment.ts`.
* **`template-queries.ts` & `InvoicePdfService`**: PostgreSQL `message_templates` with variable tokens (`{{customer_name}}`, `{{invoice_number}}`, etc.) and `pdfkit` invoice PDF attachment generation for WhatsApp & Email.
* **`pos-partial-ledger.ts`**: Tracks `orders.paid_amount`, `orders.balance_due`, `PARTIALLY_PAID` status, incremental `order_payments` installments (`collected_by_name`, `notes`), `customer_ledger` DEBIT/CREDIT sync, and `customer_activities` + `audit_logs`.
* **`backup-migration.ts` & `backup-operations.ts`**: `backup_configurations` (daily/frequency schedule, AES-256-GCM encryption, Supabase/Google cloud provider), `backup_snapshots` history, and incremental delta + settings/config snapshots.
* **`app-paths.ts` & `MediaController`**: Resolves locked `<InstallDir>/ShopPOS_Data` (`APP_DATA_DIR`) for `media/` (`products`, `customers`, `store`), `backups/`, and `auth/` (`whatsapp`, `cloud`), storing clean `/media/...` URLs instead of base64 blobs in PostgreSQL.
* **`setup-finance-sync.ts` (`syncSetupFinanceConfig`)**: Ensures store setup atomically enforces a single `is_default = true` tax rule, syncs enabled/disabled `payment_methods`, and syncs `currencies.is_default`.
* **`pos-order-customer.ts` (`assignOrderCustomer`)**: Assigns Walk-in orders or reassigns existing orders to a customer in a transaction, syncing `balance_due` and `customer_ledger` / `customer_activities`.
* **`InvoicePdfService.generateCustomerStatementPdf`**: Exposes `GET /api/customers/:customerId/statement-pdf` for A4 customer ledger PDF statements.
* **`purchasing-operations.ts` & `purchasing-queries.ts`**: Manage `suppliers`, `purchase_orders`, `purchase_order_items`, and `supplier_ledger` (PO creation, partial/full receiving with stock & optional `costPrice` sync, PO cancellation, FIFO/PO-linked supplier payments, and vendor ledger queries).
