# 🧩 Component Library & Design System Catalog

Comprehensive catalog of reusable UI primitives and feature-level domain components in `shops-app`.

All design system primitives reside inside **`apps/crm-ui`** (`@shops/crm-ui`), following the **Twenty CRM** (`packages/twenty-ui`) component architecture.

All components strictly comply with:
- **Zero Raw HTML Rule**: Never use raw `<button>`, `<input>`, or `<select>`. All controls use centralized design primitives.
- **Enterprise Crisp Radius**: Strictly minimal border radiuses (base `--radius: 0.25rem` / 4px, `rounded-sm` 2px, `rounded-md` 4px).
- **Single Component Per File**: Every component resides in its own isolated file.
- **Strict TypeScript**: Zero `any` types; strictly typed props and return types.
- **File Length Limit**: Max 200 lines per file.

---

## 1. Design System Primitives (`apps/crm-ui/src/components/` & `@shops/crm-ui`)

| Component | File Path | Props Summary | Description |
| :--- | :--- | :--- | :--- |
| **`Button`** | `components/ui/button.tsx` | `variant` (`default`, `outline`, `secondary`, `ghost`, `destructive`, `link`), `size` (`default`, `sm`, `lg`, `icon`), `asChild?: boolean` | Centralized enterprise button primitive based on Radix UI `Slot`. Provides keyboard focus rings, active scaling, and 4px enterprise radius. |
| **`Input`** | `components/ui/input.tsx` | `InputProps` (`type`, `placeholder`, `disabled`, `value`, `onChange`, standard HTML input attributes) | Crisp 4px-radius text, number, time, and file input with focus ring and card background styling. |
| **`Label`** | `components/ui/label.tsx` | `LabelProps` (`htmlFor`, children, standard Radix label attributes) | Accessible form label powered by `@radix-ui/react-label` with consistent font weight and disabled opacity states. |
| **`CustomSelect`** | `components/ui/custom-select.tsx` | `value: string`, `onValueChange: (val: string) => void`, `options: { value: string; label: string }[]`, `placeholder?: string` | Custom enterprise select dropdown with popover list, custom styling, and keyboard navigation. |
| **`Select` Family** | `components/ui/select.tsx` | `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`, `SelectSeparator` | Accessible select primitives powered by Radix UI. Provides animated drop-downs, checkmarks, and auto-scrolling. |
| **`Card` Family** | `components/ui/card.tsx` | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` | Enterprise container card with subtle borders, background glass/card tints, and crisp 4px corners. |
| **`Badge`** | `components/ui/badge.tsx` | `variant` (`default`, `secondary`, `destructive`, `outline`), children | Compact status and metadata pill with 2px minimal border radius (`rounded-sm`). |
| **`Dialog` Family** | `components/ui/dialog.tsx` | `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription` | Modal dialog primitive powered by Radix UI with backdrop blur, keyboard dismissal, and accessible focus trapping. |
| **`DropdownMenu`** | `components/ui/dropdown-menu.tsx` | `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuSeparator` | Contextual popup menu with item highlight, keyboard hotkeys, and nested submenus. |
| **`FormikInput`** | `components/ui/formik-field.tsx` (`@shops/crm-ui`) | `name: string`, `label?: string`, `labelAction?: ReactNode`, `description?: string`, `required?: boolean` | Formik-bound input wrapper with automatic red `*` required indicator, touch state, and validation error messages. |
| **`FormikSelect`** | `components/ui/formik-select.tsx` (`@shops/crm-ui`) | `name: string`, `options: SelectOption[]`, `label?: string`, `labelAction?: ReactNode`, `triggerClassName?: string` | Formik-bound select wrapper with automatic red `*` required indicator and validation error rendering. |
| **`FormikError`** | `components/ui/formik-error.tsx` (`@shops/crm-ui`) | `name: string` | Displays animated, accessible Formik error messages when a field is touched and invalid. |
| **`GoogleIcon` / `AppIcon` / `DynamicIcon`** | `components/ui/google-icon.tsx`, `components/ui/app-icon.tsx` (`@shops/crm-ui`) | `name: IconName` (required, strictly typed) / `DynamicIcon` (`name?: string \| null`) | Maps icon names to `@tabler/icons-react` SVG icons via `icon-map.ts` & `icon-map-extra.ts`. No silent `IconBox` fallback; unmapped static names fail `tsc` and unknown dynamic names return `null`. |
| **`ThemeToggle`** | `components/ui/theme-toggle.tsx` (`@shops/crm-ui`) | `showLabel?: boolean`, `className?: string` | Dark / Light mode toggle button with Sun/Moon icons and cross-tab `storage` synchronization. |
| **`PageBackButton`** | `components/page-back-button.tsx` | `href: string`, `label?: string` | History-aware back navigation button (`router.back()` with `href` fallback, `Alt+Left` shortcut). |
| **`FullScreenDialog`** | `components/ui/full-screen-dialog.tsx` (`@shops/crm-ui`) | `isOpen`, `onClose`, `title`, `description`, `icon`, `footer` | Full-viewport enterprise overlay for rich product and category creation/editing forms. |
| **`FilterPopover`** | `components/ui/filter-popover.tsx` (`@shops/crm-ui`) | `filters`, `activeCount`, `onClear` | Unified combined filter popover consolidating multi-parameter table filtering. |
| **`MultiSelectPopover`** | `components/ui/multi-select-popover.tsx` (`@shops/crm-ui`) | `options`, `selectedValues`, `primaryValue`, `onChange`, `onSetPrimary` | Multi-category & subcategory assignment popover with primary star selector. |
| **`ColorPickerPopover` & `IconPickerPopover`** | `components/ui/*-picker-popover.tsx` (`@shops/crm-ui`) | `value`, `onChange` | Twenty CRM-style dynamic color and icon pickers persisted in PostgreSQL. |
| **`ActivityTimeline`** | `components/ui/activity-timeline.tsx` (`@shops/crm-ui`) | `activities`, `isLoading` | Time-grouped vertical audit trail timeline for products and categories. |
| **`Table` Family** | `components/ui/table.tsx` | `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell` | Clean enterprise tabular data grid with zebra striping, sticky headers, and border dividers. |
| **`Tabs` Family** | `components/ui/tabs.tsx` | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` | Accessible tabbed navigation interface powered by Radix UI with crisp minimal active pill styling. |
| **`SearchInput`** | `components/ui/search-input.tsx` | `value: string`, `onChange: (val: string) => void`, `placeholder?: string`, `onClear?: () => void` | Dedicated product/customer search bar with embedded Google icon and clear action button. |

---

## 2. Setup Feature Components (`features/setup/components/`)

| Component | File Path | Props Summary | Description |
| :--- | :--- | :--- | :--- |
| **`SetupWizard`** | `features/setup/components/setup-wizard.tsx` | none (Top-level feature container) | Master onboarding orchestrator rendering a full-width scrollable form on Steps 1–6, and an exclusive 2-column split on Step 7 with live thermal receipt. |
| **`StepStepper`** | `features/setup/components/step-stepper.tsx` | `currentStep: number \| "backup" \| "gateway"`, `onSelectStep: (step) => void`, `setupSteps?: SetupStep[]` | Horizontal progress indicator displaying numbered step pills and step labels in a clean, uncluttered bar. |
| **`SetupHeader`** | `features/setup/components/setup-header.tsx` | `currentStep: number \| "backup" \| "gateway"`, `setupSteps?: SetupStep[]` | Dynamic header resolving active step number, title, and subtitle directly from PostgreSQL `setup_steps` table. |
| **`SetupNavigation`** | `features/setup/components/setup-navigation.tsx` | `currentStep`, `totalSteps`, `isSubmitting`, `onPrev`, `onNext` | Bottom control bar with previous button, step-validated next button, and the final submit/launch button. |
| **`SetupGateway`** | `features/setup/components/setup-gateway.tsx` | `onSelectChoice: ("fresh" \| "backup") => void` | Onboarding entrance screen letting users pick between a fresh 7-step guided setup or instant backup restoration. |
| **`SetupResumeBanner`** | `features/setup/components/setup-resume-banner.tsx` | `draft: SetupDraftProgress \| null`, `onResume`, `onDiscard` | Alert banner notifying the user of an uncommitted setup session saved in the database, with one-click resume. |
| **`StepStoreProfile`** | `features/setup/components/step-store-profile.tsx` | `SetupStepProps` (`values`, `setFieldValue`, `dbCountries`, `dbIndustryTemplates`) | Step 1: Industry vertical template picker (Kiryana, Cloth, Electronics, Pharmacy, General Retail) and operating region contact details. |
| **`StepStockLocations`** | `features/setup/components/step-stock-locations.tsx` | `SetupStepProps` (`values`, `setFieldValue`) | Step 2: Store branch identity and stock placing locations (sales floor, godowns, chillers) enforcing exactly ONE default location. |
| **`StoreIdentityFields`** | `features/setup/components/store-identity-fields.tsx` | `values`, `setFieldValue` | Dedicated subcomponent for Store Name, Store Location/Address, Store Code, and local PC logo file image picker. |
| **`LocationAddForm`** | `features/setup/components/location-form.tsx` | `onAdd: (name, code, type) => void`, `onCancel: () => void`, `nextIndex: number`, `locationTypes: Record<string, any>` | Form subcomponent with single `useState` object for adding a new stock location with automated uppercase code generation. |
| **`StepCurrency`** | `features/setup/components/step-currency.tsx` | `SetupStepProps` (`values`, `setFieldValue`, `dbCurrencies`) | Step 3: Database-driven currency selection from PostgreSQL `currencies` table, symbol placement (Prefix/Suffix), and decimal precision. |
| **`StepKeyboardShortcuts`** | `features/setup/components/step-keyboard-shortcuts.tsx` | `SetupStepProps` (`values`, `setFieldValue`) | Step 4: Interactive POS keyboard shortcut recorder (Ctrl+S, Alt+S, F1, F2) with browser event interception. |
| **`StepAdminRegister`** | `features/setup/components/step-admin-register.tsx` | `SetupStepProps` (`values`, `setFieldValue`, `dbPaymentMethods`) | Step 5: Master store owner credentials, login email, 4-6 digit cashier quick PIN, counter code, and dynamic database payment tenders. |
| **`StepBackupSchedule`** | `features/setup/components/step-backup-schedule.tsx` | `SetupStepProps` (`values`, `setFieldValue`) | Step 6: Automated backup storage destinations, schedule frequency, retention rules, and native PC folder selection picker. |
| **`StepTaxReceipt`** | `features/setup/components/step-tax-receipt.tsx` | `SetupStepProps` (`values`, `setFieldValue`) | Step 7: Sales tax authority name, percentage rate, NTN/STRN registration number, tax inclusive toggle, and 80mm/58mm thermal paper width. |
| **`StepBackupImport`** | `features/setup/components/step-backup-import.tsx` | none (uses `useBackupHandlers`) | File upload zone for restoring store configuration and customer Khata from JSON snapshots or one-click Pakistani sample data. |
| **`StoreConfigPreview`** | `features/setup/components/store-config-preview.tsx` | `values`, `dbCountries`, `dbIndustryTemplates`, `dbPaymentMethods` | Live synchronization card displaying app identity, active region, sample retail pricing format, and cashier terminal info. |
| **`ThermalReceiptPreview`** | `features/setup/components/thermal-receipt-preview.tsx` | `values: SetupFormValues` | Realistic simulated thermal paper roll receipt with bold [PAID] stamp, settled payment tender, live tax calculation, and barcode. |

---

## 3. Desktop Shell, Products & Catalog Components (`features/dashboard/` & `features/products/`)

| Component | File Path | Description |
| :--- | :--- | :--- |
| **`WorkspaceTabBar`** | `features/dashboard/components/workspace-tab-bar.tsx` | Frameless Electron multi-tab title bar managing up to 5 independent `WebContentsView` Chromium tabs (`Ctrl+1..5`, `Ctrl+T`, `Ctrl+W`) and window controls. |
| **`WorkspaceQuickBar`** | `features/dashboard/components/workspace-quick-bar.tsx` | Browser history controls (`← Back`, `→ Forward`, `↻ Reload`) and Quick Launch shortcuts (`F1` POS, `F2` Products, `F3` Categories, `F9` System). |
| **`ProductFormDialog`** | `features/products/components/product-form-dialog.tsx` | 70/30 ERP product workspace (`max-w-7xl`), unified category picker, optional collapsed specs, and selectable multi-store stock. |
| **`ProductFormPreviewSidebar`** | `features/products/components/product-form-preview-sidebar.tsx` | Live product preview card with image stage / dummy placeholder, margin health, live QR & barcode, and store stock summary. |
| **`LiveBarcodeQrCard`** | `features/products/components/live-barcode-qr-card.tsx` | Real-time scannable Code 128 SVG barcode and QR code preview synced with active store name from `useCatalogStore`. |
| **`ProductImagesSection`** | `features/products/components/product-images-section.tsx` | Optional multi-image uploader (up to 6 images via file upload or URL) with primary badge and removal controls. |
| **`ProductFormStockTab`** | `features/products/components/product-form-stock-tab.tsx` | Total Available Stock input + selectable Store pills for multi-store opening stock allocation. |
| **`BulkImportDialog`** | `features/products/components/bulk-import-dialog.tsx` | CSV bulk product & category import modal with downloadable template, validation, and preview table. |
| **`CustomSelect`** | `apps/crm-ui/src/components/custom-select.tsx` | Searchable Radix select wrapper with built-in filter input (`searchable` prop) and Tabler chevron icons. |
| **`SettingsPageView`** | `features/settings/components/settings-page-view.tsx` | Dedicated `/settings` (`F8`) view displaying PostgreSQL store identity, configured stores, sections shortcut directory, theme toggle, and quick links. |
| **`StoresPageView`** | `features/stores/components/stores-page-view.tsx` | Dedicated `/stores` (`F6`) view for creating, editing, and enabling/disabling dynamic Store Locations in PostgreSQL. |
| **`UnitsPageView`** | `features/units/components/units-page-view.tsx` | Dedicated `/units` (`F5`) view for creating, deactivating, migrating products between units, and deleting unused UOMs. |
| **`ProductPriceHistoryChart`** | `features/products/components/details/product-price-history-chart.tsx` | Recharts line graph on `/products/[id]` plotting Retail Price & Cost Price history from `product_activities`. |
| **`ShortcutsPageView`** | `features/shortcuts/components/shortcuts-page-view.tsx` | Dedicated `/shortcuts` (`F10`) view for recording, enabling/disabling, conflict-checking, and saving all hotkeys to PostgreSQL. |
| **`LabeledField`** | `apps/crm-ui/src/components/labeled-field.tsx` | Reusable labeled input wrapper with mandatory `*`, `(Optional)` badge, description, and error state. |
| **`OptionButtonGroup`** | `apps/crm-ui/src/components/option-button-group.tsx` | Button-type selector for 2–4 options (replacing dropdowns in Settings, POS Finalize, and Quantity Popup). |
| **`DataTable`** | `apps/crm-ui/src/components/data-table.tsx` | High-density declarative table (`py-1.5 px-2.5`, `h-8` header) with built-in column-header filters, optional `onRowClick`, `TableSkeleton`, and `EmptyState`. |
| **`AppSearchBar`** | `apps/crm-ui/src/components/app-search-bar.tsx` | Unified search input (`h-8`) with clear button, loading spinner, and optional shortcut badge used across all features. |
| **`PhoneInput`** | `apps/crm-ui/src/components/phone-input.tsx` | Reusable international phone input powered by `libphonenumber-js` with country dial-code selector and live E.164 validation. |
| **`MessageComposerDialog`** | `features/messaging/components/message-composer-dialog.tsx` | `<FullScreenDialog>` WhatsApp-only composer with saved DB templates, monospace table formatting (`whatsapp-format.ts`), optional Invoice PDF attachment, and `useWhatsappConnection()` gating. |
| **`PosTerminalView`** | `features/pos/components/pos-terminal-view.tsx` | 2-panel POS workspace (`/pos`, `F1`) with `PosTopBar`, Left Product Selection (`Alt+S` barcode, `Ctrl+K` search, `Alt+1`/`Alt+2` tabs), and Right auto-saved Draft Invoice (`PosInvoicePanel`). |
| **`PosTopBar`** | `features/pos/components/pos-top-bar.tsx` | Single-row POS top bar holding `Back`, Store title, invoice `#`, sync badge, `New`, `Discard`, `Drafts`, `Hold`, `Preview`, and `Save / Print` actions. |
| **`PosDiscardDialog`** | `features/pos/components/pos-discard-dialog.tsx` | Confirmation dialog to clear the active POS cart and void any auto-saved `HOLD` draft on the server. |
| **`PosInvoicePanel`** | `features/pos/components/pos-invoice-panel.tsx` | Right-side live draft invoice document with 10-digit invoice `#`, editable temporary name (`Untitled No. __`), line items, and totals. |
| **`PosFinalizeDialog`** | `features/pos/components/pos-finalize-dialog.tsx` | 2-step Save & Print wizard: Step 1 (`Pay Now` vs `Pay on Delivery`, payment method, conditional Transaction ID for non-cash); Step 2 (debounced customer search/entry & invoice notes). |
| **`PosSearchDialog`** | `features/pos/components/pos-search-dialog.tsx` | VS Code-style quick-search modal (`Ctrl+K`) with `↑`/`↓` keyboard navigation and `Enter` selection for POS products. |
| **`PosInvoiceCode`** | `features/pos/components/pos-invoice-code.tsx` | Renders scannable QR Code or SVG Barcode with the 10-digit invoice ID on printed receipts. |
| **`PosQuantityDialog`** | `features/pos/components/pos-quantity-dialog.tsx` | POS quantity & Pack/Loose unit entry popup with quick chips (`1, 2, 5, 10, 20`), auto-focused numeric input, and `Enter` to add to cart. |
| **`SettingsBillingRulesCard`** | `features/settings/components/settings-billing-rules-card.tsx` | Store Settings card for choosing 10-digit Invoice Sequence (`SERIAL` vs `DATE_BASED`) and Customer Uniqueness Rules in PostgreSQL. |
| **`FulfillmentPageView`** | `features/fulfillment/components/fulfillment-page-view.tsx` | Store picker & delivery queue (`/fulfillment`, `F11`) with per-item `[✓] Collected` checkboxes, Ready to Deliver, Delivered, and Pay-on-Delivery collection. |
| **`OrdersPageView`** | `features/orders/components/orders-page-view.tsx` | Orders & invoices ledger (`/orders`, `F7`) with status filters, fulfillment badges, full-page invoice links, receipt printing, and void/stock-restore actions. |
| **`InvoiceDetailView`** | `features/orders/components/invoice-detail-view.tsx` | Full-page invoice view (`/orders/[id]`) with customer details, reusable `InvoiceItemsTable`, payment breakdown, Print View, WhatsApp (Baileys), SMS, and Email actions. |
| **`InvoiceItemsTable`** | `features/orders/components/invoice-items-table.tsx` | Reusable product line-item table showing SKU/product, unit, quantity, rate, line total, and collection status. |
| **`CustomersPageView`** | `features/customers/components/customers-page-view.tsx` | Customers directory (`/customers`, `Alt+K`) with `FilterPopover` (Tier, Contact Info, Purchase Activity), `Avatar`, linked invoice counts, and soft-delete. |
| **`CustomerFormDialog`** | `features/customers/components/customer-form-dialog.tsx` | `<FullScreenDialog>` Formik + Yup form with URL + local image upload, multiple phones/emails, WhatsApp, `FormikTextarea` address & notes, and tier `OptionButtonGroup`. |
| **`CustomerDetailView`** | `features/customers/components/customer-detail-view.tsx` | 2-column Customer 360° workspace (`/customers/[id]`): left profile card + 2×2 KPI grid (`Total Sales`, `Items Purchased`, `Invoices`, `Last Sale`), right `CustomerSalesChart` + tabbed `DataTable` (`Invoices` with Paid/Unpaid status, Payment Method, Channel Transaction ID, & Payment Receipt ID; `Messages`; `Activities`). |
| **`CustomerSalesChart`** | `features/customers/components/customer-sales-chart.tsx` | Recharts `BarChart` displaying customer purchase volume aggregated with a `Monthly` / `Yearly` toggle. |
| **`HistoryBackButton`** | `components/history-back-button.tsx` | History-aware Back button (`router.back()` with `/` fallback) used in Settings instead of a fixed Dashboard link. |
| **`SettingsSidebar`** | `features/settings/components/settings-sidebar.tsx` | Full-length Settings navigation sidebar linking exclusively to `/settings/*` sub-pages (Profile, Users, Permissions, Store, Print, Devices, WhatsApp, Email, SMS, Shortcuts, Theme, System). |
| **`SettingsProfileView`** | `features/settings/components/settings-profile-view.tsx` | `/settings/profile` Formik view to update logged-in user Name & PIN while keeping Email locked. |
| **`SettingsUsersView`** | `features/settings/components/settings-users-view.tsx` | `/settings/users` staff directory (`DataTable`) + `<FullScreenDialog>` Formik user creation form for the store. |
| **`SettingsPermissionsView`** | `features/settings/components/settings-permissions-view.tsx` | `/settings/permissions` role-based access matrix (`Owner`, `Manager`, `Cashier`) across store modules. |
| **`SettingsWhatsappView`** | `features/settings/components/settings-whatsapp-view.tsx` | `/settings/whatsapp` Baileys QR pairing & live WhatsApp connection details view. |
| **`SettingsEmailView`** | `features/settings/components/settings-email-view.tsx` | `/settings/email` multi-account Google SMTP / Custom SMTP / IMAP manager with `.env` secret key mapping. |
| **`ProductLoosePricingSection`** | `features/products/components/product-loose-pricing-section.tsx` | Optional loose/cut selling configuration (e.g., 20m tape roll sold per 1m/2m) with automatic unit-rate calculation. |
| **`ProductMeasurementsSection`** | `features/products/components/product-measurements-section.tsx` | All-visible optional measurement grid (`Length`, `Width`, `Thickness`, `Weight`, `Volume`, `Pack Qty`) backed by PostgreSQL `units_of_measure`. |
| **`CreateUnitDialog`** | `features/products/components/create-unit-dialog.tsx` | Formik modal for creating custom database units (`MM`, `CM`, `ROLL`, `KG`, etc.) inline via GraphQL `createUnit`. |
| **`LowStockPageView`** | `features/inventory/components/low-stock-page-view.tsx` | Low Stock Alerts & Warehouse Restock (`/inventory/low-stock`, `Alt+L`) with KPI strip, `FilterPopover`, store/warehouse stock breakdown, quick `Restock`, and inter-warehouse `Transfer`. |
| **`ReportsPageView`** | `features/reports/components/reports-page-view.tsx` | Daily Sales & End-of-Day Z-Report (`/reports`, `Alt+Z`) with date presets, tender breakdown, Recharts revenue chart, CSV export, and printable Z-Report sheet. |
| **`SettingsTaxesView`** | `features/settings/components/settings-taxes-view.tsx` | `/settings/taxes` (`Alt+T`) Tax Rules (VAT/GST inclusive/exclusive) and Store Currencies manager. |
| **`SettingsPaymentsView`** | `features/settings/components/settings-payments-view.tsx` | `/settings/payments` (`Alt+P`) Payment Methods registry with enable/disable, Transaction ID requirement, cash change, and icon configuration. |
| **`CustomerPendingBillDialog`** | `features/customers/components/customer-pending-bill-dialog.tsx` | Formik modal to record previous/opening pending bills (`DEBIT`) into `customer_ledger` and `customers.current_balance`. |
| **`CustomerPaymentDialog`** | `features/customers/components/customer-payment-dialog.tsx` | Formik modal to collect full/partial account payments (`CREDIT`) and settle `PENDING_PAYMENT` POS invoices. |
| **`SettingsTemplatesView`** | `features/messaging/components/settings-templates-view.tsx` | `/settings/templates` (`Alt+M`) DB Message Templates manager with variable token picker and live preview. |
| **`CollectInstallmentDialog`** | `features/orders/components/collect-installment-dialog.tsx` | Formik modal on `/orders/[id]` to collect partial or full remaining installments on `PARTIALLY_PAID` / `UNPAID` invoices. |
| **`SettingsBackupsView`** | `features/backups/components/settings-backups-view.tsx` | `/settings/backups` (`Alt+B`) Cloud & Local Backup console with Google/Supabase OAuth redirect, Email Sign-Up/Sign-In, daily incremental delta scheduler, AES-256 encryption, and snapshot restore. |
| **`CustomerKpiStrip`** | `features/customers/components/customer-kpi-strip.tsx` | 4 clickable KPI cards on `/customers` (`Total Customers`, `Credit & VIP Accounts`, `Total Receivables`, `Over Credit Limit`) filtering directory segments. |
| **`CustomerCreditRail`** | `features/customers/components/customer-credit-rail.tsx` | Customer 360° profile rail with `Individual`/`Business` & `Payment Terms` badges, live Credit Health utilization meter, and billing/shipping details. |
| **`CustomerContactCard`** | `features/customers/components/customer-contact-card.tsx` | Customer form section for Primary Phone, WhatsApp-matches-primary toggle, Email, and extra phones/emails. |
| **`CustomerCreditAddressCard`** | `features/customers/components/customer-credit-address-card.tsx` | Customer form section for Payment Terms, Pay-Later credit limits, Billing/Shipping addresses, and notes. |
| **`CustomerRecordDetailDialog`** | `features/customers/components/customer-record-detail-dialog.tsx` | Modal displaying full untruncated details when clicking any Payments, Ledger, Message, or Activity row on `/customers/[id]`. |
| **`AssignCustomerDialog`** | `features/orders/components/assign-customer-dialog.tsx` | Searchable customer picker on `/orders/[id]` to assign Walk-in invoices or reassign invoices with automatic balance/ledger sync. |
| **`PosLockOverlay`** | `features/auth/components/pos-lock-overlay.tsx` | Full-window POS PIN lock screen triggered manually or on PC `suspend`/`lock-screen`, unlocking via `verifyUserPin` without clearing open tabs or carts. |
| **`AppearanceSync`** | `components/appearance-provider.tsx` | Real-time custom brand color (`--primary`, `--ring`) and root font-size (`13px`–`18px`) applier with cross-tab `storage` synchronization. |
| **`PosTerminalSkeleton` / `DirectoryTableSkeleton` / `DetailWorkspaceSkeleton` / `SettingsFormSkeleton`** | `components/ui-skeletons.tsx` | Feature-specific loading skeletons rendered by per-route `loading.tsx` files (`pos`, `customers`, `orders`, `fulfillment`, `settings`, `stores`, `units`). |
| **`FulfillmentOrderRow`** | `features/fulfillment/components/fulfillment-order-row.tsx` | Full-width list row on `/fulfillment` with expandable line-item checklist, customer details, `Archive` action, and `History` trigger. |
| **`FulfillmentHistoryDialog`** | `features/fulfillment/components/fulfillment-history-dialog.tsx` | Audit modal displaying `fromStatus → toStatus` fulfillment transitions, actor name, notes, and timestamps from `order_fulfillment_history`. |

---

## 3b. Purchasing, Suppliers & Guided Tours (`features/purchasing/`, `features/tour/`)

| Component | File Path | Description |
| :--- | :--- | :--- |
| **`SuppliersView`** | `features/purchasing/components/suppliers-view.tsx` | Vendor directory (`/suppliers`) with search, total payable summary, Pay, Ledger link, Edit, and Disable actions. |
| **`SupplierDetailView`** | `features/purchasing/components/supplier-detail-view.tsx` | Vendor profile (`/suppliers/[id]`) displaying payable balance, chronological `supplier_ledger`, and linked Purchase Orders. |
| **`SupplierFormDialog` / `SupplierPaymentDialog`** | `features/purchasing/components/supplier-*.tsx` | Formik supplier CRUD modal and DB-driven payment method + PO allocation payment dialog. |
| **`PurchasesView`** | `features/purchasing/components/purchases-view.tsx` | Purchase Orders workspace (`/purchases`) with status tabs (`ALL`, `ORDERED`, `PARTIAL_RECEIVED`, `RECEIVED`, `CANCELLED`) and supplier filter. |
| **`PoCreateDialog` / `PoReceiveDialog` / `PoDetailDialog`** | `features/purchasing/components/po-*.tsx` | Multi-item PO builder, partial/full stock receiving with optional `costPrice` sync, and PO detail/print/cancel modal. |
| **`AppTourOverlay` & `TourTriggerButton`** | `features/tour/components/app-tour-overlay.tsx`, `tour-trigger-button.tsx` | Interactive spotlight walkthrough (`dashboard`, `pos`, `customers`, `fulfillment`) persisted per user in `user_preferences` (`completed_tours`), with `Esc`/`←`/`→` navigation and reset in `/settings/profile`. |

---

## 4. Design Tokens & Constraint Checklist

- **Border Radius Standard**:
  - `rounded-sm`: 2px (`0.125rem`) - Badges, small pills, code tags.
  - `rounded-md`: 4px (`0.25rem`) - Buttons, inputs, dialogs, cards, dropdowns, table containers.
  - `rounded-lg`: 6px (`0.375rem`) - Maximum outer layout containers.
  - `rounded-full`: Exclusively reserved for circular avatars and spinning progress loaders.
- **Color Variables**: Uses HSL theme variables defined in `globals.css` (`--background`, `--foreground`, `--primary`, `--primary-foreground`, `--muted`, `--border`, `--input`, `--ring`).
- **Icons**: Static icons use `<GoogleIcon name="..." />` / `<AppIcon name="..." />` with strictly required `IconName` (`keyof typeof ICON_MAP` in `icon-map.ts` + `icon-map-extra.ts`). Dynamic database-stored icon strings render via `<DynamicIcon name={...} />` (`toIconName()`), returning `null` if unmapped with zero `IconBox` fallback.

