# Shop CRM / POS Application (`apps/shop-crm`)

Desktop & Web Point of Sale application built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **Electron**.

---

## 🏗️ Structure & Architecture

```text
apps/shop-crm/
├── app/                     # App Router pages (Thin router wrappers < 50 lines)
│   ├── page.tsx             # Root dynamic router (redirects to /setup or /login)
│   ├── setup/page.tsx       # Full-Page Multi-Step Store Setup Wizard
│   ├── login/page.tsx       # Amazon-Style Two-Step Sign-In
│   ├── forgot-password/     # Password Assistance & Recovery
│   ├── layout.tsx           # Global HTML shell with Almarai font & theme script
│   ├── globals.css          # Tailwind CSS v4 design tokens & theme definitions
│   ├── error.tsx            # Route crash boundary
│   └── global-error.tsx     # Global root crash boundary
│
├── components/              # Shared base UI primitives (Shadcn)
│   ├── ui/                  # Button, Badge, Input, Label, FormikInput, GoogleIcon
│   ├── theme-provider.tsx   # Context for Obsidian Dark / Crisp Light themes
│   └── providers.tsx        # Toast provider (Sonner) & ThemeProvider wrapper
│
├── features/                # Domain-driven feature modules
│   ├── setup/               # Full-page 7-step onboarding & initialization
│   │   ├── components/      # SetupGateway, StepStepper, Step*, Previews
│   │   ├── handlers/        # Dedicated hooks: useSetupWizardHandlers, useBackupHandlers
│   │   ├── constants/       # Initial form values, steps, labels
│   │   ├── types/           # SetupFormValues, StepProps, ComponentState
│   │   ├── validation/      # Yup schemas with libphonenumber-js & ISO currency checks
│   │   └── hooks/           # useSetupMetadata
│   │
│   └── auth/                # Amazon-Style authentication suite
│       ├── components/      # LoginView, LoginCard, LoginStepIdentifier, LoginStepPassword, ForgotPasswordView
│       ├── handlers/        # Dedicated hooks: useLoginHandlers, useForgotPasswordHandlers
│       ├── constants/       # Auth labels, initial states
│       ├── types/           # LoginValues, ComponentState, Session
│       ├── validation/      # Yup schemas for identifier & password
│       └── actions/         # Server Actions: signInAction, requestPasswordResetAction
│
├── electron/                # Electron main process & preload scripts
├── lib/                     # apiClient, cache-store, activity-buffer, error-handler, cn utility
├── scripts/                 # prepare-standalone.js for Electron packaging
└── package.json             # App workspace dependencies & scripts
```

---

## 🎨 UI Guidelines

* **Beginner Gateway & 7-Step Stepper Layout**: Sleek beginner onboarding gateway (`SetupGateway`) offering a clean choice between Fresh Store Setup and Restore from Backup, followed by a 7-step horizontal linear stepper (`StepStepper`) above a responsive two-column workspace (`max-w-7xl`) with live previews (`StoreConfigPreview` & `ThermalReceiptPreview`).
* **Multi-Location Stock Placing**: Configure primary sales counter and unlimited godowns/rooms backed by PostgreSQL `stock_locations`.
* **Dual-Mode POS Shortcuts**: Cashier keybinds (`Ctrl+S`, `F12`, etc.) with `e.preventDefault()` protecting against browser save dialogs in web fallback.
* **Automated Ledger Backup Policy**: Automated daily/EOD backup schedules with custom paths and Khata balance snapshots stored in `backup_configurations`.
* **High-Performance Caching & Activity Buffer**: In-memory read cache (`cache-store.ts`) and 5s debounced activity buffer (`activity-buffer.ts`) guaranteeing database audit compliance without locking or thrashing.
* **Database-Driven Selectables (Zero Freeform Entry)**: Currencies, symbols, precision, and placement are loaded directly from the PostgreSQL `currencies` table (`@shops/db`). Countries, business verticals, locations, hotkeys, and payment tenders are likewise populated from dedicated database tables.
* **Crisp Minimum Border Radius**: Strict 4px `--radius: 0.25rem` standard across all components (`rounded-md`, `rounded-sm`), completely eliminating bubbly corners (`rounded-2xl`, `rounded-3xl`).
* **Strict 2–3 Theme Colors**:
  1. *Canvas/Card*: `bg-background`, `bg-card`, `border-border`, `text-foreground`.
  2. *Primary Brand*: Indigo (`bg-primary text-primary-foreground`, `ring-primary`).
  3. *Muted Accent*: `bg-secondary`, `bg-muted`, `border-input`.
* **Typography**: **Almarai** Urdu / Arabic font active globally via `--font-sans`.
* **Standards (`AGENTS.md`)**:
  * Strictly $\le 200$ lines per file (all files $\le 165$ lines).
  * Exactly 1 component per file.
  * Zero `any` types.
  * Dedicated `handlers/` for all actions and event handlers.
  * Formik form state isolation.

---

## 🖥️ Running the Application

### Development (Web Browser)
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### Development (Electron Desktop)
From monorepo root:
```bash
npm run desktop:dev
```
*(or `npm.cmd run desktop:dev` in Windows PowerShell)*

### Standalone Desktop Build
```bash
npm run desktop:pack
```
Produces an unpacked binary in `dist-electron/win-unpacked/Shop CRM.exe`.
