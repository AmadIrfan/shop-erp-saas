# 📈 Shop POS — Project Progress & Milestone Log

---

## 📅 Chronological Milestone Record

### Milestone 1: Monorepo Foundation & Framework Modernization
- **Status**: Completed
- **Achievements**:
  - Restructured monorepo into a clean 3-app architecture: `apps/crm-frontend`, `apps/crm-backend`, `apps/crm-ui`.
  - Next.js 16 (App Router) + React 19 + TypeScript 5.
  - NestJS 11 Fastify API service with Drizzle ORM PostgreSQL backend.
  - Twenty CRM-inspired UI Design System in `@shops/crm-ui`.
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

### Milestone 7: Pivot to Retail Point of Sale (POS Terminal)
- **Status**: Completed
- **Achievements**:
  - Configured retail terminal parameters and Pakistani defaults:
    - Currency: `PKR` (`Rs`), Prefix format.
    - Regional dial code: Pakistan (`+92`).
    - Standard FBR General Sales Tax (GST): `18%`.
    - Payment tenders: Cash (PKR), Card, QR, and Customer Khata (Udhaar).
    - Tax compliance: STRN / NTN registration fields.

### Milestone 8: Discriminated Union Error Typing & React Cascading Render Resolution
- **Status**: Completed
- **Achievements**:
  - Resolved `Property 'error' does not exist on type '{ success: false; error: string; } | { success: boolean; }'`:
    - Refined `ServerActionResult<T>` in `lib/error-handler.ts` into a strict discriminated union.
    - Explicitly annotated Server Actions with `Promise<ServerActionResult<...>>`.
  - Bound modal close handlers to reset state cleanly, completely eliminating cascading renders and complying with React 19 rules.
  - Verified `tsc --noEmit` exits with 0 errors across both `apps/shop-crm` and `packages/db`.

### Milestone 9: Handler Separation, Single useState Rule & Centralized ApiClient
- **Status**: Completed
- **Achievements**:
  - **Separation of Handlers (`handlers/`)**: Extracted all action/event handling logic out of UI components into dedicated hooks:
    - `features/setup/handlers/use-setup-wizard-handlers.ts`
  - **Strict Single `useState` Rule**: Consolidated scattered component states into exactly 1 typed `useState` per component with dedicated state models and initial state constants.
  - **Formik Form State Isolation**: Initial form values moved to `constants/` and schemas to `validation/`.
  - **Uniform API Response & Centralized `apiClient`**:
    - Created `apps/shop-crm/lib/api-client.ts` implementing `ApiResponse<T>` and `apiClient.execute` / `apiClient.request`.
    - Automatically coordinates Sonner loading, success, and error toasts with zero `any`.

### Milestone 10: Dynamic Database Metadata & Khata Ledger
- **Status**: Completed
- **Achievements**:
  - Enhanced `payment_methods` table with `allows_change`, `requires_customer_reference`, and `surcharge_percentage`.
  - Enhanced `customers` table with `cnic`, `credit_limit`, `current_balance`, and `allow_credit`.
  - Implemented customer Khata ledger transaction tracking with running balance.

### Milestone 11: Dedicated Search & Select Components and Dual Theme Engine
- **Status**: Completed
- **Achievements**:
  - Standalone `SearchInput` component (`components/ui/search-input.tsx`).
  - Standalone `CustomSelect` component (`components/ui/custom-select.tsx`).
  - Complete Dual Theme Engine (Crisp White & Obsidian Dark):
    - `components/theme-provider.tsx`: Context provider with `localStorage` persistence and system preference detection.
    - `components/ui/theme-toggle.tsx`: Modern toggle button.
    - Replaced all hardcoded colors with semantic Tailwind v4 tokens.

### Milestone 12: Streamline to Setup & Amazon-Style Authentication Architecture
- **Status**: Completed
- **Achievements**:
  - **Pruned Unneeded Features**:
    - Safely removed `features/inventory`, `features/dashboard`, and `features/pos` to focus strictly on Store Setup and Onboarding.
    - Removed unused routes `/inventory` and `/dashboard`.
    - Simplified root `/` to conditionally redirect to `/setup` (if uninitialized) or `/login` (once store is configured).
  - **Authentication Suite Refinement (`features/auth/`)**:
    - **Removed Standalone Registration**: Removed redundant `/register` page because store owner/admin account registration is exclusively managed by the Setup Wizard (`features/setup/components/step-admin-register.tsx`).
    - **Enforced Design System Colors & Primitives**:
      - Eliminated hardcoded yellow/amber colors in favor of the application's defined theme design tokens in `globals.css` (`bg-primary`, `text-primary-foreground`, `border-border`, `bg-card`, `text-foreground`).
      - Replaced custom button with base `@/components/ui/button` (`Button`), adhering strictly to Rule 5 of `AGENTS.md`.
      - Reused `<GoogleIcon />` for all icon elements (`point_of_sale`, `visibility`, `expand_less`/`expand_more`).
      - Added **Almarai** Google Font (`wght@300;400;700;800`) in `app/layout.tsx` and configured `--font-sans` in `app/globals.css` for high-readability Urdu and Latin typography.
      - Updated the divider on the sign-in page to launch the Setup Wizard (`/setup`) for new stores.
    - Two-step Sign-In flow: Step 1 (email / phone number identifier verification) -> Step 2 (password entry with "Forgot your password?" link right-aligned, "Change" identifier link, and "Keep me signed in" checkbox).
    - Password Assistance view (`/forgot-password`): Recovery instructions and administrator contact note.
    - Standard footer with Conditions of Use, Privacy Notice, Help, and Theme Toggle.
  - **PostgreSQL Database Authentication Integration**:
    - Created `packages/db/src/auth.ts`: exports `authenticateUser`, `getUserByEmail`, `createAccountUser`, and `resetUserPassword` with SHA-256 verification and audit log recording.
  - **Strict Architecture Standards Compliance**:
    - 100% of newly created files are under 140 lines (strictly $\le 200$ lines).
    - Exactly 1 component per file.
    - Zero `any` types.
    - Dedicated event/action handler hooks (`use-login-handlers.ts`, `use-forgot-password-handlers.ts`).
    - Dedicated `types/` and `constants/` files for all models, labels, and initial states.
    - Formik form handling with Yup validation schemas (`features/auth/validation/schema.ts`).
    - Standardized `ApiResponse<T>` return signatures and centralized `apiClient.execute` calls with Sonner toasts.
  - **Verification**:
    - `tsc --noEmit` passes with 0 errors across `apps/shop-crm` and `packages/db`.
    - ESLint passes with 0 errors.

### Milestone 13: Full-Page Multi-Step Setup Wizard Redesign
- **Status**: Completed
- **Achievements**:
  - Full-page multi-step workflow with dedicated step views (`step-store-profile.tsx`, `step-currency.tsx`, `step-tax-receipt.tsx`, `step-admin-register.tsx`, `step-backup-import.tsx`).
  - Unified 2-3 core theme palette adhering to `globals.css` semantic design tokens.
  - Full component reuse adhering to `AGENTS.md` Rule 5 (`Button`, `Badge`, `FormikInput`, `GoogleIcon`, `ThemeToggle`, `Label`).

### Milestone 14: Crisp Minimal Border Radius & Non-Sidebar Setup Wizard Redesign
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
  - Implemented `.agents/skills/` for OWASP, API, and Cryptographic audits.
  - Upgraded authentication to PBKDF2 (100,000 iterations, SHA-512) and `timingSafeEqual`.
  - Added Next.js HTTP security headers and Electron loopback navigation barrier.
  - Created open-source legal docs (`LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `.github/workflows/ci.yml`).

### Milestone 21: Streamlined 4-Step Setup, Hardware & Godown Topology, Full-Form View & DB Payment Tenders
- **Status**: Completed
- **Achievements**:
  - Consolidated 7-step wizard into 4 unified steps (Store & Region, Shop & Godowns, POS & Receipt, Security & Backup).
  - Embodied the 1 Main Shop + 3 Godowns hardware store model (minimum 1 godown).
  - Added `HARDWARE` template with plumbing, electrical, paints, tools, fasteners, and building materials categories.
  - Eliminated inner scrollbars to render full-height forms naturally.
  - Integrated active payment tenders dynamically queried from PostgreSQL `payment_methods`.
  - Added high-contrast text selection (`selection:bg-primary selection:text-primary-foreground`) and `select-none` on cards.
  - Authored `docs/hardware-multi-godown-guide.md`.

### Milestone 22: Cashier POS Hotkeys Restoration & Tabler Vector Icons Architecture
- **Status**: Completed
- **Achievements**:
  - Re-integrated Cashier POS Hotkeys into Step 3 (`Ctrl+S`, `F1`, `F2`, `F4`, `Esc`).
  - Integrated `@tabler/icons-react` replacing Google Material Symbols with clean, tree-shakeable SVG icons.
  - Created `components/ui/app-icon.tsx` mapping database icon strings to Tabler icons.
  - Verified 100% compliance with $\le 200$ lines rule, `tsc --noEmit`, and ESLint.

### Milestone 23: 5-Step Golden Flow & Dedicated Interactive Cashier Hotkeys Step
- **Status**: Completed
- **Achievements**:
  - Promoted Cashier Keyboard Hotkeys into its own dedicated Step 4 in the top stepper navigation bar with `IconKeyboard`.
  - Configured live key combination recording and browser collision interception (`step-keyboard-shortcuts.tsx`).
  - Streamlined Step 3 to focus cleanly on Register, DB Payments, Tax Rules, and live Thermal Receipt preview.
  - Verified 100% compliance with $\le 200$ lines rule, `tsc --noEmit`, and ESLint.

### Milestone 24: Hardware Store Vertical Auto-Sync & PostgreSQL SCRAM Pool Hardening
- **Status**: Completed
- **Achievements**:
  - Hardened PostgreSQL pool with `parseDbConfig` URL parser in `packages/db/src/index.ts`, guaranteeing string credentials and eliminating `Error: SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`.
  - Updated `packages/db/src/auto-migrate.ts` to always run idempotent baseline seeding on startup, ensuring newly added seeds are pushed to PostgreSQL on existing databases.
  - Positioned `HARDWARE` ("Hardware & Sanitary Store") at index 0 and sorted first in `getDatabaseIndustryTemplates()` for THS.
  - Added `select-none pointer-events-none` on card title and description elements in `step-store-profile.tsx` to prevent accidental drag-selection lavender highlights.
  - Validated type safety, line limits ($\le 200$ lines), and live database sync.

### Milestone 25: Setup Completion, PBKDF2 Authentication, Offline PIN Recovery & Store Hub Gateway
- **Status**: Completed
- **Achievements**:
  - **Setup Hashing**: Required owner password (zero fallback) and hashed with 100,000-iteration PBKDF2 in `packages/db/src/setup.ts`.
  - **Centralized Routes**: Created `apps/shop-crm/lib/routes.ts` defining all app routes and imported across all handlers, components, and pages.
  - **Session Management**: Implemented HTTP-only cookie session persistence (`shop_session`), `signOutAction()`, and `getCurrentSessionAction()`.
  - **Offline Master PIN Recovery**: Implemented 2-step password assistance verifying 4-digit Master Owner PIN and updating PBKDF2 hash without internet.
  - **Store Hub**: Built `features/dashboard/` and updated `app/page.tsx` with authenticated store dashboard and POS launchpad.
  - **Verification**: `tsc --noEmit` exits with 0 errors across both packages, all 25 files strictly $\le 196$ lines, and live end-to-end tests 100% verified.

### Milestone 26: Master Password Input, Submit Binding & Seamless Store Launch
- **Status**: Completed
- **Achievements**:
  - Added Master Login Password (`ownerPassword`) field to Step 5 ("Master Security & Local Backup") in `step-security-backup.tsx`.
  - Updated `SetupFormValues`, constants, Yup schema, and Zod validator requiring password with minimum 6 characters.
  - Bound the submit button with `form="setup-form"` and `onSubmit` callback in `SetupNavigation`.
  - Auto-issued HTTP-only `shop_session` cookie upon setup completion and routed directly to `ROUTES.HOME` launching `StoreDashboardView`.
  - Verified with `tsc --noEmit` (0 errors) and all files strictly $\le 198$ lines.

### Milestone 27: Electron-Only Standalone Desktop & Security Hardening
- **Status**: Completed
- **Achievements**:
  - Removed `next dev` browser mode in favor of Electron-only standalone execution (`electron/main.js`, `server-manager.js`, `backend-manager.js`, `window-manager.js`).
  - Added per-launch `ELECTRON_APP_TOKEN` verified via `crypto.timingSafeEqual` in `apps/crm-frontend/proxy.ts` to block external browser access (`403 Forbidden`).
  - Hardened `crm-backend` (`127.0.0.1` loopback binding, loopback-restricted CORS, Zod auth payload validation, and sliding-window `AuthRateLimiter`).
  - Upgraded Next.js & `eslint-config-next` to `16.4.6` and updated open-source documentation (`README.md`, `SECURITY.md`, `.gitignore`).

### Milestone 28: Full GraphQL Cutover (`@nestjs/mercurius`)
- **Status**: Completed
- **Achievements**:
  - Migrated all 34 REST endpoints across `auth`, `catalog`, `dashboard`, `preferences`, `setup`, and `stock` to Fastify-native Mercurius GraphQL (`/graphql`), removing all legacy REST controllers.
  - Added `apiClient.graphql(...)` in `apps/crm-frontend/lib/api-client.ts` preserving `ApiResponse<T>` and Sonner toasts.

### Milestone 29: Dynamic Product Measurements, Loose Selling & DB-Only Units
- **Status**: Completed
- **Achievements**:
  - Replaced the separate Foam section with a single scrollable non-tabbed `ProductFormDialog` (`1. Details & Pricing`, `2. Measurements & Specs`, `3. Godowns Stock`).
  - Added `ProductMeasurementsSection` showing all 6 optional measurements (`Length`, `Width`, `Thickness`, `Weight`, `Volume`, `Pack Qty`) backed by `units_of_measure` and persisted to `product_specifications.measurements` (`JSONB`).
  - Added `ProductLoosePricingSection` (`allow_loose_sale`, `pack_conversion_factor`, `loose_price`) for selling partial quantities (e.g., 20m tape roll sold by 1m/2m).
  - Built Formik-powered `CreateUnitDialog` (`createUnit` GraphQL mutation) with `labelAction` red `*` support in `FormikInput` and `FormikSelect`.

### Milestone 30: Frameless `WebContentsView` Multi-Tab Browser, `/system` Page & Rule 20
- **Status**: Completed
- **Achievements**:
  - Replaced native Electron `File | Edit | Window` menu bar with frameless `WebContentsView` multi-tab browser (`electron/tab-manager.js`, max 5 tabs, `Ctrl+1..5`, `Ctrl+T`, `Ctrl+W`, `Ctrl+Tab`, `Alt+Left/Right`, `F5`).
  - Built `WorkspaceTabBar` & `WorkspaceQuickBar` (`← Back`, `→ Forward`, `↻ Reload`, Quick Launch `F1`–`F9`), plus `PageBackButton` across all inner pages.
  - Centered the dashboard (`max-w-5xl mx-auto`), added `<ThemeToggle />` with cross-tab `storage` sync, and moved `PostgreSQL 18` status & hotkeys to `/system` (`F9`).
  - Added **Rule 20: Mandatory Keyboard Shortcut Coverage** to `AGENTS.md` and completed `icon-map.ts` Tabler mappings.

### Milestone 31: Unified Settings Hub, Multi-Channel Messaging & Customer 360° Workspace
- **Status**: Completed
- **Achievements**:
  - Built `/settings/*` sub-pages (`profile`, `users`, `permissions`, `store`, `print`, `devices`, `whatsapp`, `email`, `sms`, `shortcuts`, `theme`, `activity`, `system`).
  - Integrated WhatsApp (`@whiskeysockets/baileys`), Email (`nodemailer`), SMS Gateway, `libphonenumber-js` `<PhoneInput />` with smart paste & leading-zero stripping, and `message_logs`.
  - Built 2-column Customer 360° Workspace (`/customers/[id]`) with `CustomerSalesChart`, tabbed `Invoices` / `Messages` / `Activities` / `Ledger`, and `provenanceColumns` across core tables.

### Milestone 32: Low Stock Alerts (`/inventory/low-stock`), Daily Z-Report (`/reports`) & Finance Settings
- **Status**: Completed
- **Achievements**:
  - Built `/inventory/low-stock` (`Alt+L`) with store/warehouse comparison, 1-click Restock, and inter-warehouse Transfer.
  - Built `/reports` (`Alt+Z`) with date presets, tender breakdown, Recharts trend, CSV export, and printable End-of-Day Z-Report.
  - Built Tax & Currency Manager (`/settings/taxes`, `Alt+T`) and Payment Methods Manager (`/settings/payments`, `Alt+P`).

### Milestone 33: Partial Invoice Payments, Account Credit Ledger, Message Templates & Invoice PDF
- **Status**: Completed
- **Achievements**:
  - Added partial/random invoice payments (`PARTIALLY_PAID`, `paid_amount`, `balance_due`) at POS checkout and incremental installment collection on `/orders/[id]`, synced with `customer_ledger`, `customer_activities`, and `audit_logs`.
  - Built `/settings/templates` (`Alt+M`) for DB-backed `message_templates` with `{{variable}}` tokens + live preview, and `InvoicePdfService` (`pdfkit`) for optional PDF invoice attachments on WhatsApp & Email.

### Milestone 34: Vitest Suite, `/health`, & Encrypted Incremental Cloud Backups (`/settings/backups`)
- **Status**: Completed
- **Achievements**:
  - Configured Vitest (`npm test` & `npm run check:all`) with 15 unit tests across POS math, ledger/phone normalization, DB config parsing, template substitution, and AES-256-GCM backup crypto, plus `GET /health`.
  - Built `/settings/backups` (`Alt+B`) with Google/Supabase OAuth redirect, Supabase email sign-up/in, daily/frequency-based incremental delta scheduler, AES-256-GCM encrypted `.enc.json` snapshots (including full store settings/config), and snapshot restore.

