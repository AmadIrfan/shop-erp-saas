# 📋 Features Inventory & Product Roadmap (`shops-app`)

This document tracks **all implemented features** currently live in the codebase and **all planned features** for upcoming development phases.

---

## 1. Implemented Features (Current System)

### 1.1 Store Onboarding & Authentication
- **5-Step Store Setup Wizard (`/setup`)**: PostgreSQL-backed store initialization (`store_settings`), stock locations, payment methods, keyboard shortcuts, backup config, owner account creation, and auto-resume draft progress (`setup_progress`).
- **Authentication & Recovery (`/login`, `/forgot-password`)**: PBKDF2-salted password & PIN hashing, rate-limited login, and master-PIN password recovery.

### 1.2 Dashboard & Navigation
- **Customizable Dashboard (`/`)**: PostgreSQL-driven Metro-style tile grid (`dashboard_tiles`) with live KPI counters, tile customization modal, and trash/restore support.
- **Global Keyboard Shortcuts**: DB-backed shortcuts (`keyboard_shortcuts`) across all routes, tabs, and POS actions (`Ctrl+K`, `F1`–`F11`, `Alt+N`, `Alt+1`, `Alt+2`, `Alt+H`, `Ctrl+S`).
- **Local Timezone Consistency**: PostgreSQL `timestamp` parser and `date-utils.ts` formatting all dates/times strictly in local system time.

### 1.3 Inventory, Catalog & Warehousing
- **Products Catalog (`/products`, `/products/[id]`, `F2`)**:
  - Full-screen product creation/editing (`<FullScreenDialog>`), SKU & barcode lookup, bulk CSV import (`F4`), and soft-delete (`isActive = false`).
  - Loose / sub-unit selling (`allowLooseSale`, `loosePrice`, `packConversionFactor`), dynamic measurements (`product_measurements`), product images (`product_images`), and **Price History Chart** + **Activity Audit Log** on `/products/[id]`.
- **Categories Hierarchy (`/categories`, `/categories/[id]`, `F3`)**: Multi-category assignment, Twenty CRM color & Google Material icon pickers, and category activity timeline.
- **Stock Units Manager (`/units`, `F5`)**: Dedicated page to create, activate/deactivate, migrate products between units, and safely delete unused units (`units_of_measure`).
- **Stores & Warehouses (`/stores`, `F6`)**: Multi-location store/warehouse management (`stock_locations`) with per-location stock tracking (`product_location_stock`).

### 1.4 POS Terminal, Orders & Collection
- **POS Terminal (`/pos`, `F1`)**:
  - Unified **Top Action Bar** (`New`, `Drafts`, `Save Draft`, `Print View`, `Collection`, `Orders`, `Save / Print`).
  - **Left Panel (Product Selection)**: Barcode/SKU scan (`Alt+S`), VS Code–style quick-search popup (`Ctrl+K` with `↑`/`↓`/`Enter`), `Products (Alt+1)` & `Categories (Alt+2)` tabs, and Quantity & Pack/Loose unit modal.
  - **Right Panel (Persistent Draft Invoice)**: Unique **10-digit Invoice `#`** (`SERIAL` or `DATE_BASED` sequence), editable temporary name (auto-defaults to `Untitled No. __`), dirty-checked auto-save to PostgreSQL drafts, line items, and totals.
  - **2-Step Finalize & Print Modal**:
    - *Step 1*: `Pay Now` vs `Pay on Delivery`, payment method selector, denomination chips, split tenders, and conditional **Transaction ID / Reference #** (required for card/bank/wallet, hidden for Cash).
    - *Step 2*: `350ms` debounced customer search & linking (`1 Customer → Many Invoices`), Formik customer entry, and invoice notes.
  - **Print Preview**: `80mm Thermal` and `Standard Invoice` view modes.
- **Order Collection & Delivery Queue (`/fulfillment`, `F11`)**: Per-item `[✓] Collected` checkboxes, `Ready to Deliver` / `Delivered` workflow, and Pay-on-Delivery payment collection.
- **Orders & Full-Page Invoice View (`/orders`, `/orders/[id]`, `F7`)**: High-density `DataTable` with status column filter, void/stock-restore action, reusable `InvoiceItemsTable`, full-page invoice breakdown, Print View, and direct **WhatsApp / SMS / Email** dispatch.

### 1.5 Customers CRM
- **Customers Directory (`/customers`, `Alt+K`)**:
  - `DataTable` with `AppSearchBar` and bidirectional `<FilterPopover>` + column-header filters (**Tier**, **Contact Info**, **Purchase Activity**).
  - `<FullScreenDialog>` Formik form supporting **both Image URL & local photo upload** (`<Avatar>`), Primary & Secondary Phones, WhatsApp Number, CNIC, Primary & Secondary Emails, Physical Address, and Notes (`<FormikTextarea>`).
- **Customer Detail View (`/customers/[id]`)**: Full profile card, all contacts/addresses, one-click WhatsApp/SMS/Email messaging, and all linked 10-digit POS invoices.

### 1.6 Messaging & Communications
- **WhatsApp (`@whiskeysockets/baileys`)**: Built-in Node.js WhatsApp Web pairing via QR code, automatic `515` stream reconnect & startup auto-connect, error surfacing, and direct invoice/customer messaging.
- **Multi-Email (`nodemailer`)**: Multiple Google SMTP, Custom SMTP, and IMAP accounts stored in `email_accounts` with passwords read strictly from `.env`.
- **SMS Gateway**: HTTP SMS Gateway integration (compatible with local Android SMS Gateways) with `.env` API key and OS `sms:` fallback.

### 1.7 Centralized Settings Hub (`/settings/*`)
- **Full-Height Settings Layout** with grouped sidebar and history-based `← Back` navigation:
  - **My Profile (`/settings/profile`)**: Update Name & PIN; Email locked.
  - **Users & Staff (`/settings/users`)**: View & create additional store accounts (`Owner`, `Manager`, `Cashier`).
  - **Roles & Permissions (`/settings/permissions`)**: Baseline role permission matrix.
  - **Store Settings (`/settings/store`)**: Store identity, 10-digit Invoice Sequence, Customer Uniqueness Rules, and configured stores.
  - **Print Settings (`/settings/print`)**: Default format (`80mm Thermal` vs `Standard A4`), Auto-Print toggle, Receipt Header/Footer.
  - **Devices & Hardware (`/settings/devices`)**: Barcode scanner terminator/prefix, Thermal & A4 printer names/widths.
  - **WhatsApp (`/settings/whatsapp`)**: QR pairing, live connection details, and Reset Session.
  - **Email Accounts (`/settings/email`)**: Multi-account SMTP/IMAP manager (`<FullScreenDialog>`).
  - **SMS Gateway (`/settings/sms`)**: Gateway URL & test SMS.
  - **Keyboard Shortcuts (`/settings/shortcuts`)**: All PostgreSQL shortcuts on one unified page.
  - **Theme & Appearance (`/settings/theme`)**: Light / Dark / System theme switcher.
  - **System & Diagnostics (`/settings/system`)**: PostgreSQL & runtime status.

---

## 2. Planned Features (Roadmap — Next to Implement)

### Phase A — High-Priority Operational & Settings Modules
| Feature | Target Route | Description |
|---|---|---|
| **Low Stock Alerts & Restock** | `/inventory/low-stock` | Real-time list of products at or below `min_stock_threshold`, warehouse comparison, and 1-click restock / transfer (tile already seeded). |
| **Daily Sales & Z-Report Analytics** | `/reports` | Date-range revenue summary, Cash vs. Card vs. Wallet breakdown, tax/discount totals, top products, and printable Z-Report (tile already seeded). |
| **1-Click Reorder / Clone to POS** | `/orders/[id]`, `/customers/[id]` | Load any historical invoice's items directly into a new `/pos` draft for repeat orders. |
| **Tax & Currency Manager** | `/settings/taxes` | Manage `tax_rules` (VAT/GST rates, inclusive/exclusive) and enabled `currencies` from Settings. |
| **Payment Methods Manager** | `/settings/payments` | Enable/disable `payment_methods`, edit display order, and toggle `requiresReference` (`Transaction ID`). |
| **Backups & Restore Manager** | `/settings/backups` | UI for `backup_configurations`: scheduled snapshots, 1-click JSON/SQL export, and restore. |
| **Audit Logs Viewer** | `/settings/audit` | Searchable security & activity trail from `audit_logs` (logins, voided orders, price/stock edits). |

### Phase B — Purchasing, Stock Control & Fine-Grained Access
| Feature | Target Route | Description |
|---|---|---|
| **Suppliers & Purchase Orders** | `/suppliers`, `/purchases` | Supplier directory, purchase order creation, stock receiving into warehouses, and supplier invoice tracking. |
| **Inter-Warehouse Stock Transfers** | `/inventory/transfers` | Dedicated workflow to move stock between Main Store and Warehouses with transfer receipts. |
| **Physical Stocktake / Audit** | `/inventory/stocktake` | Count sheet entry per location with variance calculation and `audit_reasons` logging. |
| **Granular User Permissions** | `/settings/permissions` | Enforce per-role / per-user permission flags across backend GraphQL resolvers and frontend routes. |
| **Customer Statement Export** | `/customers/[id]` | Printable A4 / PDF account statement of all customer invoices over a custom date range. |

### Phase C — Hardware Drivers & Open-Source Community Polish
| Feature | Target Area | Description |
|---|---|---|
| **Direct ESC/POS & Cash Drawer** | Electron / `/settings/print` | Native USB/Network ESC/POS silent thermal printing and automatic cash drawer kick from Electron. |
| **Barcode Label Designer** | `/products` | Batch print SKU/barcode stickers (`38x25mm`, `50x30mm`) with product name and price. |
| **Shift Open / Close (Registers)** | `/pos` | Multi-register cash drawer opening float, mid-shift cash drops, and closing reconciliation. |
| **Discount Coupons & Loyalty** | `/pos`, `/customers` | Promo codes, customer tier auto-discounts, and loyalty point redemption (`customers.loyaltyPoints`). |
| **API & Webhook Integrations** | `/settings/integrations` | Outbound webhooks on order completion/void for external accounting or e-commerce sync. |

---

## 3. Planned Architecture Spec: System-Wide Provenance & Actor Attribution

> **Status**: Core provenance columns, startup auto-migration (`provenance-migration.ts`), and actor/role/source wiring implemented.

### Goal
Ensure every database entity and audit/activity log records **who** inserted or modified a record (real user ID, full name, and designation/role such as `Owner`, `Admin`, `Manager`, or `Cashier` — never generic `"Staff"`), **how** it was created/modified (`MANUAL`, `CSV_IMPORT`, `POS_QUICK_CREATE`, `API`, `SEED`, `SYSTEM`), and **when** (`created_at` / `updated_at`).

### Planned Implementation Steps

1. **Shared Provenance Columns Across Core Tables (`@shops/db`)**
   - Add standard provenance columns to `products`, `categories`, `customers`, `orders`, `stock_locations`, `units_of_measure`, `users`, and `payment_methods`:
     - `created_by_id` (`uuid`, nullable FK → `users.id`)
     - `created_by_name` (`text`, e.g., `"Amad Irfan"`)
     - `created_by_role` (`text`, designation e.g., `"Owner"`, `"Admin"`, `"Manager"`, `"Cashier"`)
     - `created_via` (`text`, enum: `MANUAL` | `CSV_IMPORT` | `POS_QUICK_CREATE` | `API` | `SEED`)
     - `updated_by_id` (`uuid`, nullable FK → `users.id`)
     - `updated_by_name` (`text`)
     - `updated_by_role` (`text`)

2. **Standardize All Audit & Activity Tables**
   - Upgrade `audit_logs`, `product_activities`, `category_activities`, `customer_activities`, and `message_logs` to always store:
     - `performed_by_id` (`uuid`, FK → `users.id`)
     - `performed_by_name` (`text`, actual user display name)
     - `performed_by_role` (`text`, user designation such as `Admin`, `Owner`, `Cashier` — replacing any generic `"Staff"` or `"Store Manager"` fallback)
     - `source` (`text`: `MANUAL` | `CSV_IMPORT` | `BULK_ACTION` | `POS` | `SYSTEM`)
     - `created_at` (`timestamp` with timezone)

3. **Authenticated Actor Resolution (Backend Context)**
   - Extract the logged-in user (`id`, `name`, `role`/`designation`, `email`) from the NestJS GraphQL JWT/session guard context (`@CurrentUser()`) instead of trusting client-supplied `"Store Manager"`/`"Staff"` placeholders.
   - Pass `{ id, name, role, source }` into every database mutation (`catalog-mutations.ts`, `bulk-import-operations.ts`, `pos-operations.ts`, `stock-operations.ts`, `customer-operations.ts`, `activity-queries.ts`).

4. **Frontend UI Visibility**
   - Show `"Created by <Name> (<Role>) via <Source> on <Date>"` in Product, Category, Customer, and Invoice detail headers.
   - Display `Actor (Name • Role)`, `Source`, `Previous`, `Updated`, and `Timestamp` in `/settings/activity` and entity activity tabs.
