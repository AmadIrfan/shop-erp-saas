# 📈 Shop POS — Project Progress & Milestone Log

---

## 📅 Chronological Milestone Record

### Milestone 1: Monorepo Foundation & Framework Modernization
- **Status**: Completed
- **Achievements**:
  - Restructured monorepo into Turborepo with npm workspaces: `apps/shop-crm`, `packages/db`, `packages/typescript-config`.
  - Next.js 16 (App Router) + React 19 + TypeScript 5.
  - Electron standalone desktop runtime with packaging scripts (`desktop:dev`, `desktop:pack`, `desktop:build`).

### Milestone 2: UI Design System & Component Library
- **Status**: Completed
- **Achievements**:
  - Tailwind CSS v4 configured with `@theme inline` tokens in `app/globals.css`.
  - Shadcn UI foundation: `components.json`, `lib/utils.ts` (`cn`).
  - Base UI primitives created in `components/ui/`: `Button`, `Card`, `Badge`, `Input`, `Label`, `Dialog`, `DropdownMenu`, `Tabs`, `Table`, `Select`, `Avatar`, `Separator`, `Tooltip`.
  - Formik & Yup integrated with pre-styled `<FormikInput>` and `<FormikError>`.

### Milestone 3: Local Database & Zero Hardcoding Model
- **Status**: Completed
- **Achievements**:
  - Established Drizzle ORM + PostgreSQL client in `packages/db`.
  - Implemented database entities in `packages/db/src/schema.ts`.
  - Applied idempotent migrations with `pgcrypto` support.
  - Pre-seeded 12 international ISO currencies and 12 country profiles directly into the database.

### Milestone 4: 1st-Time Setup Wizard & Validation
- **Status**: Completed
- **Achievements**:
  - Automated detection: uninitialized stores redirect from `/` to `/setup`.
  - Integrated `validator` (RFC email & ISO 4217 currency checks).
  - Integrated `libphonenumber-js` (international phone validation per country).
  - Multi-step Formik wizard saving to local database via atomic transaction.

### Milestone 5: Feature-Based Architecture & Standards Enforcement
- **Status**: Completed
- **Achievements**:
  - Established `AGENTS.md` and `.agents/rules/coding-standards.md` enforcing:
    - Feature-based structure (`features/<name>/...`)
    - Strictly <= 200 lines per file
    - 1 component per file
    - Separate `types/` and `constants/` files
    - SOLID OOP principles
  - Built custom Antigravity skill: `.agents/skills/component-page-generator/SKILL.md`.
  - Refactored `features/setup/` into clean, focused subcomponents under 200 lines.
  - Initialized `/docs/` technical documentation suite.

### Milestone 6: Twenty CRM Metadata-Driven Architecture & Native PostgreSQL UUIDs
- **Status**: Completed
- **Achievements**:
  - Migrated all 14 database entities from `serial` (integer) to PostgreSQL native `uuid` (`gen_random_uuid()`).
  - Added metadata-driven tables: `payment_methods` and `industry_templates` in PostgreSQL.
  - Complete elimination of `lucide-react` across all UI components and pages in favor of **Google Material Symbols** (`<GoogleIcon name="..." />`).
  - Strict zero `any` type rule enforced across the entire repository.
  - Mandatory toast notifications (`lib/error-handler.ts`) and crash boundaries (`app/error.tsx`, `app/global-error.tsx`).

### Milestone 7: Pivot to Pakistani Retail Point of Sale (POS Terminal)
- **Status**: Completed
- **Achievements**:
  - Re-anchored product framing from generic CRM to a high-speed **Retail POS Billing Terminal** specifically designed for Pakistani businesses (Kiryana / Supermarket, Cloth Merchant, Mobile & Electronics, Medical Store & Pharmacy).
  - Configured Pakistani database defaults:
    - Currency: `PKR` (`Rs`), Prefix format.
    - Regional dial code: Pakistan (`+92`).
    - Standard FBR General Sales Tax (GST): `18%`.
    - Payment tenders: Cash (PKR), PayPak/1Link Card, Raast/Easypaisa/JazzCash QR, and Customer Khata (Udhaar).
    - Tax compliance: STRN / NTN registration fields.
  - Built complete `features/pos/` terminal:
    - Barcode scanner input & instant catalog search.
    - Category filtering bar loaded from database.
    - Active cart bill builder with quantity steppers and line totals.
    - Financial calculation breakdown with FBR GST.
    - Multi-tender settlement modal with quick Pakistani cash note buttons (`Rs 100`, `500`, `1000`, `5000`) and change due calculation.
    - 80mm printable thermal receipt preview modal with Bismillah header, FBR NTN/STRN, items, and tax breakdown.
    - Atomic database transaction inserting into `orders` and `order_items` with UUIDs.
  - Set home page (`/`) to directly host the POS terminal, with store configuration and metrics accessible at `/dashboard`.
### Milestone 8: Discriminated Union Error Typing & React Cascading Render Resolution
- **Status**: Completed
- **Achievements**:
  - Resolved `Property 'error' does not exist on type '{ success: false; error: string; } | { success: boolean; }'` by:
    - Refining `ServerActionResult<T>` in `lib/error-handler.ts` into a strict discriminated union separating `T = void` from `T != void`.
    - Explicitly annotating Server Actions (`submitPOSTransaction`, `submitFirstTimeSetup`, `saveProduct`, `deleteProduct`) with `Promise<ServerActionResult<...>>`.
    - Adjusting client call sites to discriminate cleanly on `if (res.success) { ... } else { ... res.error }`.
  - Resolved `Error: Calling setState synchronously within an effect can trigger cascading renders` in `pos-checkout-modal.tsx`:
    - Completely removed `React.useEffect` from `pos-checkout-modal.tsx`.
    - Derived `tenderedStr` dynamically during rendering via `customTendered !== null ? customTendered : total.toFixed(0)`.
    - Bound modal close handlers to reset state cleanly, completely eliminating cascading renders and complying with React 19 rules.
  - Verified `tsc --noEmit` exits with 0 errors across both `apps/shop-crm` and `packages/db`.

### Milestone 9: Handler Separation, Single useState Rule & Centralized ApiClient
- **Status**: Completed
- **Achievements**:
  - **Separation of Handlers (`handlers/`)**: Extracted all action/event handling logic (save, submit, cancel, delete, confirm sale) out of UI components into dedicated hooks:
    - `features/pos/handlers/use-pos-terminal-handlers.ts`
    - `features/pos/handlers/use-checkout-handlers.ts`
    - `features/inventory/handlers/use-inventory-handlers.ts`
    - `features/setup/handlers/use-setup-wizard-handlers.ts`
  - **Strict Single `useState` Rule**: Consolidated scattered component states into exactly 1 typed `useState` per component with dedicated state models and initial state constants:
    - `POSTerminalState` & `INITIAL_POS_TERMINAL_STATE` in `features/pos/`
    - `POSCheckoutModalState` & `INITIAL_CHECKOUT_MODAL_STATE` in `features/pos/`
    - `InventoryState` & `INITIAL_INVENTORY_STATE` in `features/inventory/`
    - `SetupWizardState` & `INITIAL_SETUP_WIZARD_STATE` in `features/setup/`
  - **Formik Form State Isolation**: Initial form values moved to `constants/` (`getInitialProductFormValues`, `INITIAL_SETUP_VALUES`) and schemas to `validation/`.
  - **Uniform API Response & Centralized `apiClient`**:
    - Created `apps/shop-crm/lib/api-client.ts` implementing `ApiResponse<T>` and `apiClient.execute` / `apiClient.request`.
    - Automatically coordinates Sonner loading, success, and error toasts with zero `any`.
  - **Updated Rules & Skills**:
    - Updated `AGENTS.md` with Rules 8 through 11.
    - Updated `.agents/skills/component-page-generator/SKILL.md`.
    - Updated `docs/architecture.md`.
  - **Verification**: `npx tsc --noEmit` exited with code 0 across the entire workspace.

### Milestone 10: Twenty CRM Database-Driven POS (Dynamic Denominations & Khata Ledger)
- **Status**: Completed
- **Achievements**:
  - **Dynamic Cash Denominations**:
    - Created `currency_denominations` table in PostgreSQL.
    - Quick cash note buttons (`Rs 100`, `Rs 500`, `Rs 1000`, `Rs 5000`) now load dynamically from the database based on the active store currency, replacing static constant arrays.
  - **Payment Method Rules**:
    - Enhanced `payment_methods` table with `allows_change`, `requires_customer_reference`, `surcharge_percentage`, and `min_transaction_amount`.
  - **Customer CRM & Khata (Udhaar) Ledger**:
    - Enhanced `customers` table with `cnic`, `credit_limit`, `current_balance`, and `allow_credit`.
    - Created `customer_ledger` table tracking debit (credit sale) and credit (payment receipt) transactions with running balance.
    - Added Khata checkout flow in POS: validates credit limit, updates customer balance, and creates an atomic ledger entry.
    - Extracted `POSKhataSelector` subcomponent to maintain clean 1-component-per-file and strict $\le 200$ lines.
  - **Verification**:
    - Successfully executed PostgreSQL migration for all 16 UUID tables.
    - Verified `npx tsc --noEmit` exits with 0 errors across both `packages/db` and `apps/shop-crm`.
    - 100% of files strictly $\le 180$ lines with zero `any`.

### Milestone 11: Dedicated Search & Select Components and Dual Theme (White & Dark) Engine
- **Status**: Completed
- **Achievements**:
  - **Standalone `SearchInput` Component (`components/ui/search-input.tsx`)**:
    - Reusable search input with left Google Material symbol (`barcode_scanner` or `search`), quick clear button (`close`), and keyboard shortcut badge (`Alt + S`).
    - Added `onKeyDown` prop support for keyboard shortcuts and barcode scanner auto-submission.
  - **Standalone `CustomSelect` Component (`components/ui/custom-select.tsx`)**:
    - High-performance, accessible select dropdown built on Radix UI primitive.
    - Supports per-option Google Material icons, option badges (e.g. Udhaar balances), placeholder states, error messages, and disabled items.
  - **Complete Dual Theme Engine (Crisp White & Obsidian Dark)**:
    - `components/theme-provider.tsx`: Context provider with `localStorage` persistence, system preference detection, and instantaneous DOM class switching.
    - `components/ui/theme-toggle.tsx`: Modern toggle button featuring smooth icon rotation and accessible labels.
    - Replaced all hardcoded dark hex codes (`bg-[#07080d]`) with semantic Tailwind v4 tokens (`bg-background text-foreground`, `bg-card`, etc.) across POS, Inventory, Setup Wizard, Dashboard, and Error boundaries.
  - **Integration Across Features**:
    - `features/pos/components/pos-product-grid.tsx`: Wired `SearchInput` with `Alt + S` shortcut and single `useState` adhering to Rule 9.
    - `features/pos/components/pos-khata-selector.tsx`: Wired `CustomSelect` with customer badges and live balance indicators.
    - `features/inventory/components/inventory-header.tsx`: Wired both `SearchInput` and `CustomSelect` alongside `ThemeToggle`.
    - `features/pos/components/pos-header.tsx` & `features/dashboard/components/dashboard-header.tsx`: Integrated `ThemeToggle`.
  - **Verification**:
    - 100% of files in `apps/shop-crm` $\le 180$ lines (strictly compliant with `AGENTS.md`).
    - `npx tsc --noEmit` exits with code 0 across the entire workspace.
    - POS Terminal (`/`) and Inventory (`/inventory`) return HTTP 200 OK.

### Milestone 12: Streamline to Setup & Amazon-Style Authentication Architecture
- **Status**: Completed
- **Achievements**:
  - **Pruned Unneeded Features**:
    - Safely removed `features/inventory`, `features/dashboard`, and `features/pos` to focus strictly on Store Setup and Onboarding.
    - Removed unused routes `/inventory` and `/dashboard`.
    - Simplified root `/` to conditionally redirect to `/setup` (if uninitialized) or `/login` (once store is configured).
  - **Authentication Suite Refinement (`features/auth/`)**:
    - **Removed Standalone Registration**: Removed redundant `/register` page, handlers, and actions because store owner/admin account registration is exclusively managed by the Setup Wizard (`features/setup/components/step-admin-register.tsx`).
    - **Enforced Design System Colors & Primitives**:
      - Eliminated hardcoded yellow/amber colors in favor of the application's defined theme design tokens in `globals.css` (`bg-primary`, `text-primary-foreground`, `border-border`, `bg-card`, `text-foreground`).
      - Replaced custom button with base `@/components/ui/button` (`Button`), adhering strictly to Rule 5 of `AGENTS.md`.
      - Reused `<GoogleIcon />` for all icon elements (`point_of_sale`, `visibility`, `expand_less`/`expand_more`).
      - Added **Almarai** Google Font (`wght@300;400;700;800`) in `app/layout.tsx` and configured `--font-sans` in `app/globals.css` for high-readability Urdu and Latin typography.
      - Updated the divider on the sign-in page to launch the Setup Wizard (`/setup`) for new stores.
    - Two-step Sign-In flow: Step 1 (email / phone number identifier verification) -> Step 2 (password entry with "Forgot your password?" link right-aligned, "Change" identifier link, and "Keep me signed in" checkbox).
    - Modeled on Amazon's clean, minimalist layout structure while strictly following the project's brand palette.
    - Standard footer with Conditions of Use, Privacy Notice, Help, and Theme Toggle.
  - **PostgreSQL Database Authentication Integration**:
    - Created `packages/db/src/auth.ts`: exports `authenticateUser`, `getUserByEmail`, `createAccountUser`, and `resetUserPassword` with SHA-256 verification and audit log recording.
  - **Strict Architecture Standards Compliance**:
    - 100% of newly created files are under 140 lines (strictly $\le 200$ lines).
    - Exactly 1 component per file.
    - Zero `any` types.
    - Dedicated event/action handler hooks (`use-login-handlers.ts`, `use-register-handlers.ts`, `use-forgot-password-handlers.ts`).
    - Dedicated `types/` and `constants/` files for all models, labels, and initial states.
    - Formik form handling with Yup validation schemas (`features/auth/validation/schema.ts`).
    - Standardized `ApiResponse<T>` return signatures and centralized `apiClient.execute` calls with Sonner toasts.
  - **Verification**:
    - `tsc --noEmit` passes with 0 errors across `apps/shop-crm` and `packages/db`.
    - ESLint passes with 0 errors.

### Milestone 13: Crisp Minimal Border Radius & Non-Sidebar Setup Wizard Redesign
- **Status**: Completed
- **Achievements**:
  - **Sleek Non-Sidebar Setup Wizard Architecture**:
    - Removed left sidebar rail (`setup-sidebar.tsx`) per user requirements for an uncluttered, modern multi-step layout.
    - Built sleek top navigation bar in `apps/shop-crm/features/setup/components/setup-wizard.tsx` with Shop POS branding, "Retail Terminal Setup" designation, "Restore Backup" toggle button, and integrated `ThemeToggle`.
    - Created `apps/shop-crm/features/setup/components/step-stepper.tsx`: horizontal linear progress bar displaying Steps 1 to 4 with minimal `rounded-sm` indicators, step names, sub-labels, and connecting dividers.
    - Centered setup container (`max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8`) with crisp card styling (`rounded-md border border-border bg-card`).
  - **Strict Database-Driven Selectables (Zero Freeform Entry)**:
    - Completely refactored `apps/shop-crm/features/setup/components/step-currency.tsx` so currencies, symbols, placements, and decimal precisions are selected directly from the PostgreSQL `currencies` table (`getDatabaseCurrencies`).
    - Eliminated raw freeform text boxes for standard currency codes and symbols; users pick active database currencies, and format rules (Prefix/Suffix, 2 decimals vs 0 decimals) are cleanly pre-selected from database parameters.
    - Integrated live POS Terminal & Receipt Price Preview displaying formatted amounts (`Rs 2,450.00`, `$ 2,450.00`, etc.).
    - Verified all countries (`countries` table), business verticals (`industry_templates` table), and payment tenders (`payment_methods` table) are queried dynamically from PostgreSQL.
  - **Minimal Border Radius Standard Across All Primitives**:
    - Updated CSS variables in `app/globals.css`: `--radius: 0.25rem` (4px), `--radius-sm: 0.125rem` (2px), `--radius-md: 0.25rem` (4px), `--radius-lg: 0.375rem` (6px), `--radius-xl: 0.5rem` (8px).
    - Eliminated bubbly border radiuses (`rounded-2xl`, `rounded-3xl`, `rounded-full` on cards/containers) across all components.
    - Updated UI primitives in `components/ui/`: `card.tsx` (`rounded-md`), `input.tsx` (`rounded-md`), `button.tsx` (`rounded-md` / `rounded-sm`), `badge.tsx` (`rounded-sm`), `dialog.tsx` (`rounded-md`), `dropdown-menu.tsx` (`rounded-md`), `select.tsx` (`rounded-md`), `custom-select.tsx` (`rounded-md`), `search-input.tsx` (`rounded-md`), `table.tsx` (`rounded-md`), `tabs.tsx` (`rounded-md`).
    - Updated Auth components (`auth-logo.tsx`, `login-card.tsx`, `forgot-password-view.tsx`) to `rounded-md`.
  - **Rules Codification**:
    - Added **Rule 12: Strict Minimum Border Radius Rule** to `AGENTS.md` and `.agents/rules/coding-standards.md`.
    - Added **Rule 13: Database-Driven Selectables Rule** to `AGENTS.md` and `.agents/rules/coding-standards.md`.
  - **Verification**:
    - `tsc --noEmit` exits with code 0 across both `apps/shop-crm` and `packages/db`.
    - ESLint exits with code 0 across all app, component, feature, and lib files.
    - 100% of files in `apps/shop-crm/features/setup` and `apps/shop-crm/components/ui` strictly $\le 178$ lines (well below the 200 lines limit).

### Milestone 14: Two-Column Live Preview, Thermal Receipt Engine & Section Separation
- **Status**: Completed
- **Achievements**:
  - **Red Asterisks for Required Fields**:
    - Enhanced `FormikInput` in `components/ui/formik-field.tsx` to automatically identify required fields (via `required` prop or label ending in `*`) and render `<span className="text-destructive font-bold text-sm">*</span>`.
    - Updated all step labels to consistently present clear red asterisks for mandatory inputs.
  - **Clean Section Separation on Step 1 (Store Profile)**:
    - Structured `step-store-profile.tsx` into 3 visually distinct, organized sections:
      1. *Store Identity*: Business Name, Branch Code.
      2. *Business Vertical*: Dynamic PostgreSQL industry templates selection (`industry_templates` table).
      3. *Contact & Physical Location*: Operating country selector with dial code (`countries` table), phone number, email, and physical store address.
  - **Thermal Receipt Configuration & Live Print Preview (Step 3)**:
    - Added thermal receipt printer configuration options to `step-tax-receipt.tsx`:
      - Paper Roll Width selector: `80mm` (Standard POS Roll) vs `58mm` (Compact Mini Roll).
      - Toggle: Print Tax NTN/STRN on receipt.
      - Toggle: Print Shop Phone & Address on receipt.
      - Tax Authority, standard rate, tax inclusive/exclusive toggle, and receipt header/footer policy.
    - Built `thermal-receipt-preview.tsx` (165 lines, strictly $\le 200$ lines):
      - Realistic thermal paper look with tear-off perforated edges and monospaced typography.
      - Live updating store branding, tax registration, invoice metadata, sample itemized billing table, live calculated subtotal/tax/grand totals using the selected currency symbol and formatting, payment tender, footer policy, and 1D simulated barcode.
  - **Live Store Configuration Preview (Steps 1, 2, & 4)**:
    - Built `store-config-preview.tsx` (144 lines, strictly $\le 200$ lines):
      - Displays live business brand header, branch badge, industry preset icon, operating region, billing currency with live shelf price preview, contact overview, and cashier/terminal credentials.
  - **Responsive Two-Column Setup Workspace**:
    - Refactored `setup-wizard.tsx` to `max-w-7xl` with a responsive grid (`lg:grid-cols-12`):
      - Left column (`lg:col-span-7`): Active step form.
      - Right column (`lg:col-span-5` sticky): Dynamically displays `ThermalReceiptPreview` on Step 3, and `StoreConfigPreview` on Steps 1, 2, and 4.
  - **Rules Codification**:
    - Added **Rule 14: Mandatory Plan-First, Questionnaire & User Approval Gate** to `AGENTS.md` and `.agents/rules/coding-standards.md`.
  - **Verification**:
    - `tsc --noEmit` exits with code 0 across `apps/shop-crm` and `packages/db`.
    - ESLint exits with code 0 across all files.
    - 100% of files strictly $\le 181$ lines (well below the 200-line ceiling).

### Milestone 15: 7-Step Setup Wizard, Multi-Location Stock Placing, Dual-Mode POS Hotkeys, Automated Backup Protection & Cache-Buffered Activity Logging
- **Status**: Completed
- **Achievements**:
  - **Plan-First User Approval Gate (Rule 14)**:
    - Formulated comprehensive architectural proposal `setup-expansion-plan.md` in artifacts.
    - Presented structured design decisions, database schemas, cache designs, and keyboard capture flow; explicitly approved by the user.
  - **Step 0: Beginner Gateway (`SetupGateway`)**:
    - Clean beginner onboarding entry point offering two clear cards:
      1. *Fresh Store Setup*: Initializes standard inventory, default counter, hotkeys, and policies.
      2. *Restore from Backup / Cloud*: Drag-and-drop or browse local JSON backup archives with progress indicator.
  - **Step 2: Multi-Location Stock Placing (`StepStockLocations` & `LocationAddForm`)**:
    - Supports setting up minimum 1 primary location (`Main Display Shelf & Counter`) and unlimited secondary rooms/godowns (`Back Store Room / Godown`, `Cold Storage / Freezer`, `Distribution Warehouse`).
    - Stored in newly created PostgreSQL table `stock_locations` with compound index `idx_stock_locations_store_default`.
  - **Step 5: POS Keyboard Shortcuts & Cashier Hotkeys (`StepKeyboardShortcuts`)**:
    - Pre-configured defaults: `Ctrl+S` (Save & Print Thermal Receipt), `F12` (Quick Pay Cash), `Alt+S` (Search Product / Barcode), `Alt+K` (Add Customer Khata), `Escape` (Cancel / Clear Bill).
    - Interactive hotkey recorder capturing key combinations with `e.preventDefault()`, intercepting browser "Save Page As" dialog so `Ctrl+S` works identically in Electron desktop shell and fallback web browsers.
    - Stored in newly created PostgreSQL table `keyboard_shortcuts` with compound index `idx_keyboard_shortcuts_store_action`.
  - **Step 7: Automated Backup & Ledger Protection (`StepBackupSchedule`)**:
    - Destination selection: Local Drive / Partition, Secondary Drive / USB, Network Attached Storage / Cloud Sync.
    - Frequency selector: Daily at EOD (Recommended), Every 12 Hours, Weekly, Manual Only.
    - Retention period selector (30, 60, 90, 180 days) and automated Khata balance ledger snapshot toggles.
    - Stored in newly created PostgreSQL table `backup_configurations` with index `idx_backup_config_store`.
  - **High-Performance Caching & Activity Buffer**:
    - Built `lib/cache-store.ts`: In-memory TTL cache (`MemoryCacheStore`) for fast read-through metadata lookups, eliminating redundant database roundtrips.
    - Built `lib/activity-buffer.ts`: In-memory buffer (`ActivityBuffer`) debouncing and flushing audit events every 5 seconds to `audit_logs` table via `writeBatchAuditLogs`, preventing database thrashing on rapid cashier operations.
  - **Complete 7-Step Stepper & Setup Integration**:
    - Updated `step-stepper.tsx`, `setup-header.tsx`, `setup-navigation.tsx`, and `store-config-preview.tsx` for all 7 steps.
    - Atomic 9-table store initialization transaction in `packages/db/src/setup.ts`.
  - **Verification**:
    - `tsc --noEmit` exits with code 0 across both `apps/shop-crm` and `packages/db`.
    - ESLint exits with code 0 across all files.
    - 100% of files in `features/setup` and `packages/db` strictly $\le 193$ lines (well below the 200 lines ceiling).

### Milestone 16: Universal Timestamps & Soft Delete Architecture (`is_active`, `created_at`, `updated_at`)
- **Status**: Completed
- **Achievements**:
  - **Plan-First User Approval Gate (Rule 14)**:
    - Formulated and published architectural proposal `soft-delete-and-timestamps-plan.md` in artifacts.
    - Presented design decisions regarding existence vs. operational states, ledger immutability, backup preservation, and DDL modularization; approved by user.
  - **Universal Schema Standardization Across All 19 PostgreSQL Tables**:
    - Standardized `created_at` (`timestamp DEFAULT now() NOT NULL`) across all 19 entities.
    - Standardized `updated_at` (`timestamp DEFAULT now() NOT NULL`) across all 19 entities.
    - Standardized `is_active` (`boolean DEFAULT true NOT NULL`) across all 19 entities for platform-wide soft deletion.
    - Preserved operational toggle flags (`is_enabled`, `is_available`) alongside `is_active` to cleanly separate lifecycle deletion from runtime cashier toggles.
  - **DDL Modularization ($\le 200$ Lines Limit)**:
    - Split `packages/db/src/ddl.ts` into:
      - `packages/db/src/ddl-core.ts` (124 lines): Core store settings, users, registers, tax, currencies, countries, verticals, and payment methods.
      - `packages/db/src/ddl-commerce.ts` (151 lines): Catalog, products, customers, Khata ledger, orders, order items, stock locations, hotkeys, backups, and audit logs.
      - `packages/db/src/ddl.ts` (13 lines): Barrel export concatenating core and commerce DDL scripts.
  - **Database Migration & Seeding**:
    - Created `packages/db/drizzle/0003_timestamps_and_soft_delete.sql` containing non-destructive `ALTER TABLE ... ADD COLUMN IF NOT EXISTS ...` statements.
    - Updated `packages/db/src/migrate.ts` with all 19 tables in `TABLES_TO_RESET`.
  - **Active Filtering & Soft Delete Helper**:
    - Updated `queries.ts`, `config-queries.ts`, `setup.ts`, and `auth.ts` to automatically filter by `where(eq(table.isActive, true))`.
    - Implemented generic `softDeleteRecord<T>(table, id)` utility in `packages/db/src/queries.ts` with strict TypeScript typing (zero `any`).
  - **Verification**:
    - `tsc --noEmit` exits with code 0 across both `apps/shop-crm` and `packages/db`.
    - ESLint exits with code 0 across all files.
    - 100% of files in `packages/db/src` are strictly $\le 193$ lines (well below the 200-line ceiling).

### Milestone 17: Auto-DB Provisioning, Setup Resume, App Customization & Viewport Layout
- **Status**: Completed
- **Achievements**:
  - **Plan-First User Approval Gate (Rule 14)**:
    - Formulated and published architectural proposal `setup-resilience-and-layout-plan.md` in artifacts; approved by user.
  - **Self-Healing Auto-Database Provisioning (`auto-migrate.ts`)**:
    - Built autonomous provisioning engine in `packages/db/src/auto-migrate.ts`.
    - On first request, connects to PostgreSQL maintenance database (`postgres`), creates `shop_crm` database if non-existent, applies complete DDL schemas, and seeds initial data with zero manual commands.
  - **Dynamic Database-Driven Setup Steps (`setup_steps`)**:
    - Onboarding steps (1 to 7) stored and resolved dynamically from PostgreSQL `setup_steps` table.
    - Updated `step-stepper.tsx` to render dynamically from database steps.
  - **Crash-Resilient Draft Progress & 1-Click Resume (`setup_progress`)**:
    - Built continuous draft saving in `packages/db/src/setup-queries.ts` (1.5s debounced typing + instant step switch).
    - Built `features/setup/components/setup-resume-banner.tsx`: Surfaces a recovered draft banner with 1-click "Resume Setup" or "Discard" actions.
  - **App Name & Brand Icon Customization**:
    - Added `app_name` and `app_icon` columns to `store_settings` schema, DDL, and migrations.
    - Added App Display Name input and Google Material Symbol Brand Icon picker to Step 1 (`step-store-profile.tsx`) with quick retail presets (`storefront`, `point_of_sale`, `shopping_cart`, `checkroom`, `local_pharmacy`, `devices`, `local_dining`).
    - Live sync display in `store-config-preview.tsx`.
  - **Headerless Layout & Independent Left Form Scroll**:
    - Removed top navigation bar from `setup-wizard.tsx`; integrated Theme Toggle and Restore Backup actions directly into the stepper header.
    - Locked main screen viewport to `h-screen overflow-hidden`.
    - Implemented independent left form scrolling (`overflow-y-auto`) with fixed bottom navigation (`SetupNavigation`) and pinned right-column live preview.
  - **Verification**:
    - `tsc --noEmit` exits with code 0 across both `apps/shop-crm` and `packages/db`.
    - ESLint exits with code 0 across all files.
    - 100% of files strictly $\le 194$ lines (strictly compliant with Rule 2).

### Milestone 18: Per-Step Zod Validation Gates, Single Default Location Constraint & 100% Component Purity
- **Status**: Completed
- **Achievements**:
  - **Plan-First User Approval Gate (Rule 14)**:
    - Formulated and published architectural proposal `setup-validation-and-component-library-plan.md` in artifacts; approved by user.
  - **Per-Step Validation Gate (Zod + Formik)**:
    - Created `features/setup/validation/step-validator.ts` (131 lines) providing dedicated Zod schemas for Steps 1 through 7 (`Step1StoreProfileSchema`, `Step2StockLocationsSchema`, `Step3CurrencySchema`, `Step4TaxReceiptSchema`, `Step5KeyboardShortcutsSchema`, `Step6AdminRegisterSchema`, `Step7BackupScheduleSchema`).
    - Integrated `validateStepValues(step, values)` into `useSetupWizardHandlers` (`handleNext`), blocking progression and surfacing immediate user-friendly Sonner error toasts whenever required fields are empty or invalid.
    - Updated Yup schema in `schema.ts` to include `appName` for whole-form submission safety.
  - **Single Default Location Mutual Exclusivity**:
    - Enforced in `step-stock-locations.tsx` and `location-form.tsx` that exactly ONE location can be designated as the default sales floor (`isDefault: true`).
    - Selecting any location as primary automatically clears the default flag on all other locations.
    - Deleting a default location automatically transfers primary status to the first remaining location, preventing orphan states.
  - **100% Component Purity (Zero Raw HTML Elements)**:
    - Replaced all raw HTML tags (`<button>`, `<input>`, `<select>`, `<label>`) across all setup feature components with design system primitives (`Button`, `Input`, `CustomSelect`, `Label`, `Badge`, `GoogleIcon`).
    - Updated:
      - `location-form.tsx`: `<Input>`, `<Button>`, single typed `useState` object.
      - `step-store-profile.tsx`: `<CustomSelect>`, `<Button>`, `<Input>`.
      - `step-currency.tsx`: `<Button>` selection pills.
      - `step-tax-receipt.tsx`: `<Button>` toggles for tax calculation mode and paper roll width; `<Label>`.
      - `step-keyboard-shortcuts.tsx`: `<Button>` key recorder and reset defaults.
      - `step-admin-register.tsx`: `<Button>` payment tender pills, `<Label>`.
      - `step-backup-schedule.tsx`: `<Button>` destination, frequency, and retention cards; `<Input>` folder path and scheduled time; `<Label>`.
      - `step-backup-import.tsx`: `<Input>` file uploader, `<Button>`.
      - `step-stepper.tsx`: `<Button>` step navigation and utility triggers.
  - **Component Library & Design Catalog (`docs/component-library.md`)**:
    - Documented all 16 shared UI primitives (`Button`, `Input`, `Label`, `CustomSelect`, `Select`, `Card`, `Badge`, `Dialog`, `DropdownMenu`, `FormikInput`, `FormikError`, `GoogleIcon`, `ThemeToggle`, `Table`, `Tabs`, `SearchInput`).
    - Documented all 17 setup feature components (`SetupWizard`, `StepStepper`, `SetupHeader`, `SetupNavigation`, `SetupGateway`, `SetupResumeBanner`, `StepStoreProfile`, `StepStockLocations`, `LocationAddForm`, `StepCurrency`, `StepTaxReceipt`, `StepKeyboardShortcuts`, `StepAdminRegister`, `StepBackupSchedule`, `StepBackupImport`, `StoreConfigPreview`, `ThermalReceiptPreview`).
    - Listed props, descriptions, file paths, and enterprise 4px border radius tokens.
  - **Verification**:
    - `tsc --noEmit` exits with code 0 across both `apps/shop-crm` and `packages/db`.
    - ESLint exits with code 0 across all files.
    - 100% of files strictly $\le 188$ lines (well below the 200-line ceiling).

### Milestone 19: Dynamic Steps, Full-Width Layout, PC Folder Picker, Thermal PAID Tag & Payment Tenders in DB
- **Status**: Completed
- **Achievements**:
  - **Plan-First User Approval Gate (Rule 14)**:
    - Formulated and published architectural proposal `setup-layout-and-steps-refactoring-plan.md` in artifacts; questionnaire preferences resolved with user.
  - **Dynamic Database-Driven Setup Header (`setup-header.tsx`)**:
    - Completely eliminated hardcoded `STEP_HEADINGS` record and static `TOTAL_STEPS = 7`.
    - Passed `setupSteps` (from `dbSetupSteps`) to `SetupHeader`, dynamically pulling title, subtitle, and total step count directly from the PostgreSQL `setup_steps` table with graceful fallbacks.
  - **Single-Column Full-Width Form Layout & Smooth Scroll**:
    - Refactored `setup-wizard.tsx` so Steps 1 through 6 render in a centered, spacious single-column container (`max-w-4xl mx-auto w-full`).
    - Entire form is fully visible and smoothly scrollable (`overflow-y-auto`) with fixed bottom navigation controls (`SetupNavigation`).
    - Exclusively reserved the 2-column split layout for the final step (Step 7: Tax Rules & Thermal Print Preview).
  - **Clean, Clutter-Free Top Stepper (`step-stepper.tsx`)**:
    - Removed the "Restore Backup" button and light/dark mode `<ThemeToggle />` from the top stepper bar, presenting a distraction-free progress bar.
  - **Step 1 Refactoring (Business Vertical & Operating Region)**:
    - Removed `appName` and Google icon presets grid from Step 1 (`step-store-profile.tsx`), focusing cleanly on Pakistani industry vertical templates (Kiryana, Cloth, Electronics, Pharmacy, General Retail) and operating region contacts.
  - **Step 2 Refactoring (Store Setup, Code, Logo Upload & Godowns)**:
    - Created `store-identity-fields.tsx` subcomponent (<100 lines) for Store Name (`storeName`), Physical Location (`address`), Store Code (`branchCode`), and local PC Logo File Picker (`<Input type="file" accept="image/*" />`).
    - Preserved product placing godowns and display shelves in `step-stock-locations.tsx` with strict single-default mutual exclusivity.
  - **Step 7 Thermal Receipt "PAID" Stamp & Dynamic Tender**:
    - Moved "Tax Rules & Thermal Receipt" to Step 7 (the final step).
    - Added high-contrast, authentic thermal receipt `*** PAID ***` stamp and dynamic settlement payment tender display (e.g. `SETTLED VIA CASH (PKR)`, `SETTLED VIA RAAST INSTANT QR`) in `thermal-receipt-preview.tsx`.
  - **PostgreSQL Payment Tenders Expansion & Custom Add**:
    - Expanded `INITIAL_PAYMENT_METHODS` in PostgreSQL seeds with Cash, Card (PayPak/1Link), Raast Instant QR, JazzCash Till, Easypaisa QR, Customer Khata, Bank Transfer, and Cheque.
    - Updated `step-admin-register.tsx` to dynamically query and display all tenders from PostgreSQL, with an inline "Add Custom Payment Tender" tool.
  - **PC Folder Selection Picker in Backup Configuration (`step-backup-schedule.tsx`)**:
    - Integrated native PC folder selection (`<input type="file" webkitdirectory directory />`) and "Browse Folder..." button, allowing direct Windows Explorer folder selection alongside editable path input.
  - **Verification**:
    - `tsc --noEmit` exits with code 0 across both `apps/shop-crm` and `packages/db`.
    - ESLint exits with code 0 across all files.
    - 100% of files strictly $\le 196$ lines (strictly compliant with Rule 2).

### Milestone 20: Cybersecurity Hardening & Open-Source Readiness
- **Status**: Completed
- **Achievements**:
  - **Plan-First User Approval Gate (Rule 14)**:
    - Formulated and published architectural proposal `cybersecurity-and-open-source-readiness-plan.md` in artifacts; MIT license and PBKDF2 selected.
  - **Cybersecurity Audit Skills**:
    - Created `.agents/skills/owasp-audit/SKILL.md` (OWASP Top 10 automated review).
    - Created `.agents/skills/api-audit/SKILL.md` (Next.js server action input validation and auth gates).
    - Created `.agents/skills/crypto-audit/SKILL.md` (Cryptographic verification and timing attack defenses).
  - **Node.js Native PBKDF2 Upgrade (`packages/db/src/auth.ts`)**:
    - Replaced unsalted SHA-256 with Node.js `crypto.pbkdf2Sync` (100,000 iterations, 64-byte keylen, SHA-512) and 16-byte cryptographically secure random salt.
    - Constant-time password verification via `crypto.timingSafeEqual`.
    - Completely removed plain-text password fallback; backward-compatible migration for legacy hashes.
  - **Internal Error Sanitization (`apps/shop-crm/lib/error-handler.ts`)**:
    - Sanitized internal database errors in production (masking `ECONNREFUSED`, `relation "`, `column "` leakages).
  - **Next.js HTTP Security Headers (`apps/shop-crm/next.config.ts`)**:
    - Configured `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
  - **Electron Navigation Barrier (`apps/shop-crm/electron/main.js`)**:
    - Added `will-navigate` loopback restriction and external browser link opening via `shell.openExternal`.
  - **Open-Source Repository Governance**:
    - Created `LICENSE` (MIT License).
    - Created `SECURITY.md` (Vulnerability disclosure policy and reporting).
    - Created `CONTRIBUTING.md` (Community guidelines enforcing `AGENTS.md` and the 200-line rule).
    - Created `CODE_OF_CONDUCT.md` (Contributor Covenant v2.1).
    - Created `.github/workflows/ci.yml` (GitHub Actions CI for lint, typecheck, build).

### Milestone 21: Streamlined 4-Step Setup, Hardware & Godown Topology, Full-Form View & DB Payment Tenders
- **Status**: Completed
- **Achievements**:
  - **Consolidated 4-Step Architecture**:
    - Reduced fragmented 7-step onboarding to 4 purposeful milestones:
      1. **Step 1: Store & Regional Identity**: Store name, app display name, Hardware vertical template, custom business vertical, country, auto-currency (PKR), phone, email, and NTN.
      2. **Step 2: Shop & Godowns (Inventory)**: Embodies 1 Main Shop POS Office + 3 Godowns (Bulk & Heavy, Hardware & Tools, Paints & Solvents) with minimum 1 godown constraint and dynamic addition.
      3. **Step 3: POS Terminal, Payment Tenders & Receipt**: Terminal register, active payment tenders queried from PostgreSQL `payment_methods`, GST tax rules, and live thermal receipt designer.
      4. **Step 4: Master Security & Local Backup**: Master admin account, cashier PIN, and local PC folder selection picker for automated scheduled backups.
  - **Full-Form Display (Zero Inner Scrollbars)**:
    - Removed `h-screen overflow-hidden` and nested scroll containers from `setup-wizard.tsx`.
    - Natural full-height layout (`min-h-screen py-6 px-4`) so the entire form is visible and unobstructed.
  - **Hardware & Sanitary Store Template (`packages/db/src/seeds.ts`)**:
    - Added `HARDWARE` template with starter categories for Sanitary & Plumbing, Electrical & Wiring, Paints & Chemicals, Hand & Power Tools, Fasteners & Fitting Hardware, and Building Materials.
  - **PostgreSQL Active Payment Tenders Selector (`payment-methods-grid.tsx`)**:
    - Dynamic tender selector directly connected to `payment_methods` DB table (Cash, Raast, Card, JazzCash, EasyPaisa, Khata/Store Credit, Bank Transfer, Cheque).
  - **High-Contrast Text Selection & Interaction Hardening**:
    - Updated `app/layout.tsx` to `selection:bg-primary selection:text-primary-foreground` (WCAG AAA compliant).
    - Added `select-none` to all cards and base buttons to prevent accidental text selection.
  - **Documentation**:
    - Created `docs/hardware-multi-godown-guide.md` documenting hardware store topology, godown hierarchies, and payment tender workflows.

### Milestone 22: Cashier POS Hotkeys Restoration & Tabler Vector Icons Architecture
- **Status**: Completed
- **Achievements**:
  - **Cashier POS Hotkeys Restoration (`pos-hotkeys-panel.tsx`)**:
    - Built dedicated cashier hotkeys panel into Step 3 ("POS Terminal, Payments & Receipt"), enabling high-speed retail checkout without touching the mouse:
      - `Ctrl+S`: Complete Sale & Print Thermal Receipt
      - `F1`: Quick Product / Barcode Search
      - `F2`: Modify Item Quantity
      - `F4`: Apply Bill / Line Discount
      - `Esc`: Clear Active Cart / Void Sale
    - Saved into PostgreSQL `keyboard_shortcuts` table atomically on setup completion.
  - **Tabler Vector Icons Integration (`@tabler/icons-react`)**:
    - Transitioned from Google Material Symbols webfont to official Tabler SVG vector React icons (`@tabler/icons-react`).
    - Evaluated `@tabler/core` vs `@tabler/icons-react` to prevent CSS framework conflicts with Tailwind CSS v4.
    - Created `components/ui/app-icon.tsx` mapping PostgreSQL string icon names (`storefront`, `warehouse`, `construction`, `payments`, `receipt_long`, `keyboard`, `shield_person`, `tune`, etc.) directly to Tabler vector SVG components (`IconBuildingStore`, `IconBuildingWarehouse`, `IconTools`, `IconCash`, `IconReceipt`, `IconKeyboard`, `IconShieldCheck`, etc.).
    - Maintained `components/ui/google-icon.tsx` as a drop-in adapter to guarantee zero regressions.
    - Removed external Google Material Symbols stylesheet from `app/layout.tsx`.
  - **Verification**:
    - `tsc --noEmit` exits with code 0 across both `apps/shop-crm` and `packages/db`.
    - ESLint exits with code 0.
    - 100% of files strictly $\le 195$ lines (fully compliant with Rule 2).

### Milestone 23: 5-Step Golden Flow & Dedicated Interactive Cashier Hotkeys Step
- **Status**: Completed
- **Achievements**:
  - **5-Step Golden Flow Promotion**:
    - Promoted Cashier Keyboard Hotkeys into its own dedicated **Step 4** in the top stepper navigation bar, giving high-speed checkout ergonomics first-class visibility.
    - Updated PostgreSQL `setup_steps` seed to 5 steps with `IconKeyboard`.
    - Updated `TOTAL_STEPS = 5`, `SETUP_STEPS`, and `STEP_NAMES` across constants, types, and Zod validator.
  - **Interactive Key Recording & Cashier Test Pad (`step-keyboard-shortcuts.tsx`)**:
    - Cashiers can view standard hardware retail defaults (<kbd>Ctrl+S</kbd>, <kbd>Alt+S / F1</kbd>, <kbd>Alt+K</kbd>, <kbd>F1</kbd>, <kbd>F2</kbd>, <kbd>Escape</kbd>).
    - Features live key recording ("Press Keys..." listener) with browser shortcut collision interception (preventing default browser Save As dialogs).
  - **De-cluttered Step 3**:
    - Step 3 now focuses purely on Terminal Register, PostgreSQL DB Payment Tenders, GST Sales Tax, and live Thermal Receipt Preview.
  - **Verification**:
    - `tsc --noEmit` passed across `packages/db` and `apps/shop-crm` (0 errors).
    - ESLint passed (0 errors).
    - 100% of files strictly $\le 195$ lines.

### Milestone 24: Hardware Store Vertical Auto-Sync & PostgreSQL SCRAM Pool Hardening
- **Status**: Completed
- **Achievements**:
  - **PostgreSQL Connection Pool Hardening (`packages/db/src/index.ts`)**:
    - Replaced unparsed `process.env.DATABASE_URL!` connection string handling with native `parseDbConfig` URL parsing.
    - Guarantees explicit string values for `user`, `password`, `host`, `port`, and `database` with safe fallbacks (`postgres:postgres@localhost:5432/shop_crm`).
    - Completely resolved `Error: SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string` on draft auto-saves and queries.
  - **Guaranteed Auto-Sync (`packages/db/src/auto-migrate.ts`)**:
    - Updated `ensureDatabaseAndTablesExist` to always execute idempotent baseline seeding (`seedInitialData`) on startup even if tables already exist.
    - Added unique index handling and upsert logic for `industry_templates`, `stock_locations` (1 Main Shop + 3 Godowns), and `keyboard_shortcuts` (10 POS hotkeys).
    - Positioned `HARDWARE` ("Hardware & Sanitary Store") at index 0 as the primary recommended vertical for single-shop + multi-godown businesses (THS).
  - **Card Selection & Text Contrast Immunity (`step-store-profile.tsx`)**:
    - Applied `select-none pointer-events-none` on card title `span` and description `p` elements to permanently prevent browser drag-selection lavender highlight rectangles.
    - Styled active vertical card with crisp `ring-2 ring-primary bg-primary/10` and Tabler vector checkmark.
  - **Verification**:
    - `tsc --noEmit` exits with code 0 across both `apps/shop-crm` and `packages/db`.
    - Live database test verified `Result: true`, 6 industry templates with `HARDWARE` first, 4 stock locations, and zero SCRAM errors on `saveDatabaseSetupProgress`.
    - 100% of modified files strictly $\le 182$ lines (compliant with Rule 2 $\le 200$).

### Milestone 25: Setup Completion, PBKDF2 Authentication, Offline PIN Recovery & Store Hub Gateway
- **Status**: Completed
- **Achievements**:
  - **Setup Hashing & Validation Hardening (`packages/db/src/setup.ts`, `packages/db/src/setup-types.ts`)**:
    - Enforced mandatory owner password (no insecure fallback) and hashed with 100,000-iteration PBKDF2 (`hashPassword`).
    - Added idempotent `onConflictDoUpdate` / `onConflictDoNothing` for store settings, users, registers, categories, stock locations, and hotkeys.
    - Extracted `SetupPayload` to `setup-types.ts` to keep `setup.ts` strictly at 158 lines (Rule 2 $\le 200$).
  - **Centralized Route Registry (`lib/routes.ts`)**:
    - Defined strongly-typed `ROUTES` constants (`HOME`, `SETUP`, `LOGIN`, `FORGOT_PASSWORD`, `DASHBOARD`, `POS`) across the application.
    - Fixed login redirect loop in `use-login-handlers.ts` to redirect directly to `ROUTES.HOME`.
  - **Session Management (`features/auth/actions/index.ts`)**:
    - Implemented HTTP-only cookie sessions (`shop_session`) in `signInAction`.
    - Added `signOutAction()` and `getCurrentSessionAction()`.
  - **Offline Master PIN Password Recovery (`features/auth/`, `packages/db/src/auth.ts`)**:
    - Implemented `resetPasswordWithPin` verifying the 4-digit Master Owner PIN configured during setup without requiring external SMTP or internet.
    - Built 2-step UI with dedicated `forgot-password-reset-step.tsx` subcomponent.
  - **Store Hub & POS Gateway (`features/dashboard/`, `app/page.tsx`)**:
    - Built `StoreDashboardView` displaying active hardware store brand (THS), 4 locations (Main Shop + 3 Godowns), Cashier Hotkeys, and Launch POS button.
    - Updated `app/page.tsx` with authenticated route evaluation.
  - **Verification**:
    - `tsc --noEmit` passed across both `packages/db` and `apps/shop-crm` (0 errors).
    - End-to-end database test verified store initialization, auth check, PIN reset, and new password sign-in.
    - 100% of files strictly $\le 196$ lines.

### Milestone 30: Next.js App Router Route Groups `(auth)` & `(dashboard)` Layout Architecture
- **Status**: Completed
- **Achievements**:
  - **Server Component Layout (`app/(dashboard)/layout.tsx`)**:
    - Created persistent Next.js Server Component layout evaluating auth and store setup on the server before transmitting HTML to the client.
    - Eliminates client-side hydration waterfalls and unauthenticated screen flashes.
    - Renders `<DashboardHeader />` and `<DashboardFooter />` persistently so navigation between dashboard routes maintains header state and live shift clock uninterrupted.
  - **Native Suspense & Error Boundaries (`loading.tsx`, `error.tsx`)**:
    - Connected `<DashboardLoadingView />` to `app/(dashboard)/loading.tsx` for native React 19 Suspense.
    - Implemented `app/(dashboard)/error.tsx` crash boundary with automatic Sonner toast notifications and retry button (Rule 7).
  - **Route Groups Separation (`app/(auth)/`)**:
    - Organized `/login` and `/forgot-password` under `app/(auth)/layout.tsx` with centered card layout.
  - **Simplified Feature Views (`store-dashboard-view.tsx`)**:
    - Reduced `store-dashboard-view.tsx` from 108 lines down to 85 lines by delegating shell rendering to `layout.tsx`.
  - **Verification**:
    - All files strictly $\le 189$ lines (Rule 2 $\le 200$).
    - Zero `any` types verified (Rule 6).
    - `tsc --noEmit` passed with 0 errors across `apps/shop-crm` and `packages/db`.














