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
| **`GoogleIcon` / `AppIcon`** | `components/ui/google-icon.tsx` (`@shops/crm-ui`) | `name: string`, `className?: string`, `size?: number` | Maps Material Symbol string names stored in PostgreSQL to crisp `@tabler/icons-react` SVG icons via `icon-map.ts`. |
| **`ThemeToggle`** | `components/ui/theme-toggle.tsx` (`@shops/crm-ui`) | `showLabel?: boolean`, `className?: string` | Dark / Light mode toggle button with Sun/Moon icons and cross-tab `storage` synchronization. |
| **`PageBackButton`** | `components/page-back-button.tsx` | `href: string`, `label?: string` | Standardized inner-page back navigation button (`← Dashboard`, `← Categories`, `Alt+Left` shortcut). |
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
| **`PosTerminalView`** | `features/pos/components/pos-terminal-view.tsx` | 2-panel POS workspace (`/pos`, `F1`) with `PosTopBar`, Left Product Selection (`Alt+S` barcode, `Ctrl+K` search, `Alt+1`/`Alt+2` tabs), and Right auto-saved Draft Invoice (`PosInvoicePanel`). |
| **`PosTopBar`** | `features/pos/components/pos-top-bar.tsx` | Unified POS top bar holding Store title, 10-digit invoice `#`, sync badge, `New`, `Drafts`, `Save Draft`, `Print View`, `Collection`, `Orders`, and `Save / Print` actions. |
| **`PosInvoicePanel`** | `features/pos/components/pos-invoice-panel.tsx` | Right-side live draft invoice document with 10-digit invoice `#`, editable temporary name (`Untitled No. __`), line items, and totals. |
| **`PosFinalizeDialog`** | `features/pos/components/pos-finalize-dialog.tsx` | 2-step Save & Print wizard: Step 1 (`Pay Now` vs `Pay on Delivery`, payment method, conditional Transaction ID for non-cash); Step 2 (debounced customer search/entry & invoice notes). |
| **`PosSearchDialog`** | `features/pos/components/pos-search-dialog.tsx` | VS Code-style quick-search modal (`Ctrl+K`) with `↑`/`↓` keyboard navigation and `Enter` selection for POS products. |
| **`PosQuantityDialog`** | `features/pos/components/pos-quantity-dialog.tsx` | POS quantity & Pack/Loose unit entry popup with quick chips (`1, 2, 5, 10, 20`), auto-focused numeric input, and `Enter` to add to cart. |
| **`SettingsBillingRulesCard`** | `features/settings/components/settings-billing-rules-card.tsx` | Store Settings card for choosing 10-digit Invoice Sequence (`SERIAL` vs `DATE_BASED`) and Customer Uniqueness Rules in PostgreSQL. |
| **`FulfillmentPageView`** | `features/fulfillment/components/fulfillment-page-view.tsx` | Store picker & delivery queue (`/fulfillment`, `F11`) with per-item `[✓] Collected` checkboxes, Ready to Deliver, Delivered, and Pay-on-Delivery collection. |
| **`OrdersPageView`** | `features/orders/components/orders-page-view.tsx` | Orders & invoices ledger (`/orders`, `F7`) with status filters, fulfillment badges, receipt printing, and void/stock-restore actions. |
| **`ProductLoosePricingSection`** | `features/products/components/product-loose-pricing-section.tsx` | Optional loose/cut selling configuration (e.g., 20m tape roll sold per 1m/2m) with automatic unit-rate calculation. |
| **`ProductMeasurementsSection`** | `features/products/components/product-measurements-section.tsx` | All-visible optional measurement grid (`Length`, `Width`, `Thickness`, `Weight`, `Volume`, `Pack Qty`) backed by PostgreSQL `units_of_measure`. |
| **`CreateUnitDialog`** | `features/products/components/create-unit-dialog.tsx` | Formik modal for creating custom database units (`MM`, `CM`, `ROLL`, `KG`, etc.) inline via GraphQL `createUnit`. |

---

## 4. Design Tokens & Constraint Checklist

- **Border Radius Standard**:
  - `rounded-sm`: 2px (`0.125rem`) - Badges, small pills, code tags.
  - `rounded-md`: 4px (`0.25rem`) - Buttons, inputs, dialogs, cards, dropdowns, table containers.
  - `rounded-lg`: 6px (`0.375rem`) - Maximum outer layout containers.
  - `rounded-full`: Exclusively reserved for circular avatars and spinning progress loaders.
- **Color Variables**: Uses HSL theme variables defined in `globals.css` (`--background`, `--foreground`, `--primary`, `--primary-foreground`, `--muted`, `--border`, `--input`, `--ring`).
- **Icons**: Strictly rendered via `<GoogleIcon name="..." />` using Google Material Symbols Outlined. Icon names are stored as strings in PostgreSQL.

