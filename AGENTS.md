# 🏛️ Architecture & Coding Standards (AGENTS.md)

These guidelines are mandatory for all AI agents and developers working on the `shops-app` codebase. Adhere to them on every prompt and file edit.

---

## 1. Feature-Based Architecture
Group code by domain feature rather than technical layer. Each feature inside an app resides under `features/<feature-name>/`:

```text
features/<feature-name>/
├── components/          # 1 component per file (strictly <= 200 lines)
│   ├── subcomponent-a.tsx
│   └── subcomponent-b.tsx
├── handlers/            # Dedicated action & event handler hooks/functions
│   └── use-<feature>-handlers.ts
├── constants/           # Static text, presets, initial values, state defaults
│   └── index.ts
├── types/               # TypeScript interfaces, types, state models, enums
│   └── index.ts
├── hooks/               # Feature-specific state/query hooks
│   └── use-<feature>.ts
├── validation/          # Yup / Zod validation schemas
│   └── schema.ts
├── actions/             # Next.js Server Actions / API calls
│   └── index.ts
└── index.ts             # Public feature export barrel
```

---

## 2. Strict File Size & Component Rules
- **Maximum 200 Lines**: No file may exceed 200 lines of code. If a file approaches 180-200 lines, extract subcomponents or helpers.
- **1 Component Per File**: Each file must export exactly one primary React component. Subcomponents must have their own separate files.
- **No Inline Static Data**: Move all static arrays, dropdown options, and mock objects to `constants/` files.
- **No Inline Types**: Move all complex types, form interfaces, and data models to `types/` files.

---

## 3. SOLID & Object-Oriented Principles
- **Single Responsibility Principle (SRP)**: Each component, hook, or utility must do exactly one thing well.
- **Open/Closed Principle (OCP)**: Components should be open for extension via composition and props, closed for invasive modification.
- **Liskov Substitution Principle (LSP)**: UI components must extend base HTML or Radix primitive attributes seamlessly.
- **Interface Segregation Principle (ISP)**: Split fat prop types into focused, reusable interfaces.
- **Dependency Inversion Principle (DIP)**: Depend on abstractions (server actions, interfaces, hooks) rather than direct database/runtime couplings inside UI components.

---

## 4. Zero Hardcoding Rule (Twenty CRM Model)
- Every business parameter (currencies, taxes, branches, store names, payment methods, categories, industry templates) must be stored in and loaded from the PostgreSQL database (`@shops/db`).
- Formatters and calculations must query database configuration, never assume fixed currency symbols or static percentages.
- Google Material Symbols are used for icons, with icon names stored as strings in PostgreSQL columns.

---

## 5. Reusable Component First
- Always reuse base primitives from `@/components/ui/` (`Button`, `Card`, `Badge`, `Input`, `Label`, `Dialog`, `Table`, `Tabs`, `FormikInput`, `GoogleIcon`).
- Never reinvent common UI elements.

---

## 6. Strict Zero `any` Type Rule
- **NEVER use the `any` type under any circumstance.**
- Use strict TypeScript interfaces, type aliases, generic type parameters, or discriminated unions.
- For unknown caught values, use `unknown` and narrow with type guards or helper utilities (`error instanceof Error ? error.message : ...`).

---

## 7. Mandatory Toast Notifications & Crash Boundaries
- **Surface Errors via Toasts**: Every catch block, mutation failure, and server action error must trigger a user-facing toast using Sonner (`toast.error(...)` or `handleClientError()`).
- **Crash Boundaries**: Every route tree must be protected by Next.js `error.tsx` / `global-error.tsx` components that present an intuitive recovery UI and fire a toast notification.

---

## 8. Separation of Action & Event Handlers (`handlers/`)
- Functions like save form (`handleSave`, `handleSubmit`), cancel (`handleCancel`, `handleClose`), delete (`handleDelete`), and sale confirmation (`handleConfirmSale`) must **NEVER** be declared inline inside UI components.
- Move all handlers to dedicated hooks or handler modules under `features/<feature-name>/handlers/` (e.g. `use-<feature>-handlers.ts`).
- UI components must focus exclusively on rendering and event wiring.

---

## 9. Strict Single `useState` Rule (Nested State Object)
- In UI components, declare strictly **ONE `useState` hook** per component with a nested typed state object:
  ```typescript
  const [state, setState] = React.useState<FeatureComponentState>(INITIAL_FEATURE_STATE);
  ```
- Do not scatter state across multiple separate `useState` calls.
- Define `FeatureComponentState` in `types/` and `INITIAL_FEATURE_STATE` in `constants/`.

---

## 10. Form State via Formik in Dedicated Files
- All interactive forms must utilize Formik.
- Form initial values must be defined in `constants/` (e.g. `INITIAL_PRODUCT_FORM`).
- Validation schemas must be defined in `validation/` (e.g. `createValidationSchema`).
- Never define inline form initial values or validation rules within JSX.

---

## 11. Uniform API Response Contract & Centralized `apiClient`
- All backend Server Actions and API endpoints must return a constant, uniform discriminated union contract:
  ```typescript
  export type ApiResponse<T = void> =
    | ([T] extends [void] ? { success: true; message?: string } : { success: true; data: T; message?: string })
    | { success: false; error: string; code?: string };
  ```
- Execute all actions and endpoints through the centralized, strongly-typed `apiClient` (`@/lib/api-client.ts`):
  ```typescript
  const res = await apiClient.execute(() => saveProduct(values), {
    loadingMessage: "Saving...",
    successMessage: "Saved successfully",
    toastId: "save-toast",
  });
  ```
- All server routes and actions must reside in dedicated `actions/` or `api/` files.

---

## 12. Strict Minimum Border Radius Rule
- **No Bubbly or Overly Rounded Corners**: Large border radiuses (`rounded-2xl`, `rounded-3xl`, `rounded-full` on cards, dialogs, inputs, tables, containers) are strictly forbidden across the application.
- **Enterprise Crisp Radius**: Use strictly minimal and consistent border radius values:
  - Base radius: `--radius: 0.25rem` (4px).
  - Small elements & badges: `rounded-sm` (2px).
  - Cards, inputs, buttons, tables, dropdowns, dialogs: `rounded-md` (4px).
  - Maximum outer containers: `rounded-lg` (6px) or `rounded-md` (4px).
  - `rounded-full` is reserved exclusively for circular user avatars and spinning loading indicators.
- All UI component primitives in `@/components/ui/` (`card.tsx`, `button.tsx`, `input.tsx`, `badge.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `select.tsx`, `custom-select.tsx`, `search-input.tsx`, `table.tsx`, `tabs.tsx`) and CSS variables in `globals.css` must maintain this crisp standard.

---

## 13. Database-Driven Selectables Rule
- **Zero Freeform Parameter Entry**: All standard system selectable options, entities, and configuration parameters must reside in and be queried from PostgreSQL database tables (`@shops/db`):
  - **Currencies & Formats**: Stored in and loaded from the `currencies` table (`code`, `name`, `symbol`, `symbol_placement`, `decimal_places`, `is_default`, `is_enabled`). Users select from active database currencies rather than typing raw codes or symbols into freeform text fields.
  - **Countries & Dial Codes**: Stored in and loaded from the `countries` table (`iso_code`, `name`, `phone_code`, `default_currency_code`).
  - **Business Verticals**: Stored in and loaded from the `industry_templates` table (`code`, `name`, `icon`, `description`, `starter_categories`).
  - **Payment Tenders**: Stored in and loaded from the `payment_methods` table (`code`, `display_name`, `icon`, `is_enabled`, `allows_change`, `requires_reference`).
- UI forms and wizards must load selectable options asynchronously using server actions (`fetchSetupMetadata`) or database queries, binding form fields to database records with zero inline hardcoded business lists.

---

## 14. Mandatory Plan-First, Questionnaire & User Approval Gate
- **Never Jump Directly into Implementation**: Before editing or creating code for any new task, feature, or refactoring:
  1. **Formulate a Structured Plan**: Break the request down into a clear architectural proposal with numbered tasks and sub-tasks, identifying exact file paths, component boundaries, and potential edge cases.
  2. **Ask Clarifying Questions & Offer Suggestions**: Proactively identify design choices, business logic alternatives, or technical trade-offs. Present opinionated suggestions/recommendations alongside questions for the user to select or guide.
  3. **Wait for Explicit User Approval**: Present the plan to the user and pause. Do NOT edit files or execute implementation tasks until the user reviews the plan, answers any questions, and gives explicit approval to proceed.
  4. **Execute Incrementally**: Once approved, execute the tasks 1 by 1 according to the user's guidance, validating against all architectural rules at each step.

---

## 15. Universal Full-Width High-Density Layout
- **Zero Max-Width Constraints on Layout**: Large desktop displays must utilize full horizontal screen width. The main layout (`layout.tsx`) must strictly use `<main className="flex-1 w-full px-3 py-2 space-y-2">` without `max-w-7xl` or `mx-auto` containers.
- **No Redundant Child Padding**: Child page wrappers (`page.tsx`) must never introduce secondary outer padding (e.g. `p-6` or `max-w-7xl`) that creates redundant margins.
- **Enterprise Density**: Use compact vertical margins, small headers, and dense table rows (`py-1.5` to `py-2`) to maximize above-the-fold information density.

---

## 16. Table-Level Skeleton Loading & Zero Full-Page Blocking
- **Zero Layout Shifts**: Never unmount table containers, toolbars, or table headers when data is loading, searching, filtering, or sorting.
- **Table-Specific Skeletons**: Inside `<TableBody>`, render `<TableSkeleton rows={N} cols={M} />` during loading transitions. Full-page blocking spinners are strictly prohibited for data tables.
- **Table-Embedded Empty States**: When a filter returns zero records, render `<EmptyState />` inside a spanning table cell (`<tr><td colSpan={N}><EmptyState /></td></tr>`), maintaining table headers in place.

---

## 17. URL-Embedded Modal State (`?action=new`, `?edit=id`)
- **Deep-Linkable Modals**: Entity creation and editing dialogs must reflect in URL search parameters (`?action=new`, `?edit=ENTITY_ID`, `?action=new&parentId=ID`).
- **Browser Navigation**: Closing a modal resets the URL query param via `router.push(pathname)`. Pressing browser Back/Forward must seamlessly open and close modals.
- **Pure Derived State (React 19)**: Derive modal visibility and active entity directly from `useSearchParams()` during render. Never call `setState` synchronously within `useEffect` to sync URL state.
- **Full-Screen Enterprise Overlays**: For rich catalog creation and editing, use `<FullScreenDialog>` with clean edge-to-edge headers, scrollable body content, and action footers.

---

## 18. Unified Combined Filter Popovers
- **No Toolbar Clutter**: Avoid scattering multiple separate dropdowns across table toolbars.
- **Single Combined Popover**: Consolidate multi-parameter filtering into one dedicated "Filters" button (`<FilterPopover />`) showing active filter count (`Filters (2)`).
- **Removable Tag Chips**: Display active filters as compact inline chips with 1-click `✕` dismiss buttons directly in the toolbar.
- **Header Synchronization**: Table column header filters and the toolbar popover must synchronize bidirectionally with the same underlying state.

---

## 19. Centralized Button Design System & Zero Ad-Hoc Inline Overrides
- **Zero Inline Button Colors & Radiuses**: Never pass ad-hoc background colors (`bg-primary`, `bg-indigo-600`), hover states (`hover:bg-primary/90`), text colors (`text-primary-foreground`), or border radiuses (`rounded-sm`, `rounded-md`) to `<Button>` primitives.
- **Single Source of Truth**: All button colors, fonts, border radiuses, and states must derive strictly from the centralized design system (`buttonVariants` in `@shops/crm-ui`) backed by `--primary`, `--radius`, etc. in `globals.css`.
- **Clean Call Sites**: Call sites must simply specify semantic variants and sizes (e.g. `<Button size="sm">`, `<Button variant="outline" size="sm">`). To update the color scheme, branding, or corner sharpness of the application, developers edit strictly `globals.css`.





---

## 20. Mandatory Keyboard Shortcut Coverage
- **Every Page, Tab & Component Has a Shortcut**: Every new route/page, workspace tab, and primary interactive dialog/action must define and register a keyboard shortcut key (e.g., `Ctrl+1`–`Ctrl+5` for tabs, `Ctrl+T` / `Ctrl+W` for tab lifecycle, `F1`–`F12` or `Ctrl+...` for pages and forms).
- **Discoverability**: Display the assigned shortcut badge (e.g., `F1`, `F9`, `Ctrl+1`) on the corresponding button, tab, or `/shortcuts` customization page.

---

## 21. Zero Hardcoded Fallback Data (Strict DB-First Only)
- **No Frontend Fallback Arrays**: Never define or fall back to hardcoded business arrays (e.g., dummy tiles, hardcoded audit reason presets, hardcoded shortcut defaults, or static store names) in UI components or context providers.
- **Single Source of Truth in PostgreSQL**: All configurable entities (dashboard tiles, keyboard shortcuts, audit reasons, store settings, units, categories, stores/locations) must be queried directly from PostgreSQL via backend APIs. If the database returns empty or errors, render an explicit empty/error state rather than masking it with fake fallback data that can cause write mismatches or crashes.

---

## 22. Mandatory Automated Rule-Gate & Documentation Sync
- **Run `npm run verify:rules`**: Before concluding any feature or bugfix, run `npm run verify:rules` alongside `typecheck` to verify `<= 200` lines per file, `<Button>` usage (no raw `<button>`), zero `any` types, and zero hardcoded store names.
- **Sync Docs on Every Feature**: Update `docs/component-library.md`, `docs/architecture.md`, and `docs/database-schema.md` whenever components, routes, caching, or tables are added or changed.

---

## 23. Strict English-Only Terminology Rule
- **Standard English Everywhere**: All UI labels, button text, table headers, database seed display names, and documentation must use clear, standard English terminology exclusively (e.g., `Store`, `Warehouse`, `Customer Credit`, `Account Credit`).
- **No Regional/Non-English Terms**: Never use non-English or colloquial terms such as `Khata`, `Udhaar`, or `Godown` in user-facing text or seed display names.

---

## 24. Dedicated Settings Sub-Page Rule
- **Dedicated Page per Configuration Domain**: Every system or application configuration (My Profile, Store Settings, WhatsApp, Email Accounts, SMS Gateway, Keyboard Shortcuts, Theme, Print Settings, Devices, System Diagnostics) must have its own dedicated sub-route under `/settings/*` inside the shared Settings sidebar.
- **No Operational Routes in Settings**: Operational screens (POS, Customers, Products, Orders) must not be placed inside the Settings navigation sidebar.
