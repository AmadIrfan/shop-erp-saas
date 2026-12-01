# shop-erp-saas — Retail Store Management & Billing Monorepo

Modern TypeScript monorepo built with **Turborepo**, **npm workspaces**, **Next.js 16 (App Router)**, **NestJS 11 (Fastify)**, **React 19**, **Electron**, and **PostgreSQL** with **Drizzle ORM** (inspired by the **Twenty CRM** multi-tier architecture).

---

## 📁 Repository Structure

```text
shops-app/
├── apps/
│   ├── crm-frontend/            # Desktop POS Client (Next.js 16 + React 19 + Electron)
│   │   ├── app/                 # Next.js App Router (React 19, Tailwind CSS 4)
│   │   ├── features/            # Domain-driven features (products, dashboard, setup, auth)
│   │   ├── electron/            # Frameless Electron main, server/backend/window managers
│   │   ├── lib/                 # apiClient (GraphQL fetch facade), toast, error handlers
│   │   ├── proxy.ts             # Per-launch Electron token guard (blocks external browsers)
│   │   ├── types/               # Pure domain contracts & Electron IPC types
│   │   └── package.json         # Workspace package: crm-frontend
│   │
│   ├── crm-backend/             # Backend API Service (NestJS 11 Fastify + Mercurius GraphQL + PostgreSQL)
│   │   ├── src/database/        # Schemas, Migrations, Seeds, Drizzle ORM client, auto-migrate
│   │   ├── src/modules/         # GraphQL Resolvers & Services: Catalog, Stock, Preferences, Setup, Auth, Dashboard
│   │   ├── src/common/          # HttpExceptionFilter & security utilities
│   │   ├── drizzle.config.ts    # Drizzle Kit configuration
│   │   └── package.json         # Workspace package: crm-backend
│   │
│   └── crm-ui/                  # Design System & UI Kit (@shops/crm-ui - Twenty CRM Model)
│       ├── src/components/      # 21 UI Primitives (Button, Card, Dialog, Table, Toast...)
│       ├── src/lib/utils.ts     # cn() class merger
│       ├── src/index.ts         # Public component barrel export
│       └── package.json         # Workspace package: @shops/crm-ui
│
├── docs/                        # Architecture, database schema, milestone progress
├── .agents/                     # Antigravity custom skills & coding rules
├── AGENTS.md                    # Mandatory coding standards (<= 200 lines, zero any)
├── package.json                 # Monorepo root configuration & scripts ("workspaces": ["apps/*"])
└── turbo.json                   # Turborepo task pipelines
```

---

## 🚀 Key Modules & Active Routes

| Module | Route / Path | Description |
|---|---|---|
| **POS Frontend** | **`/`** | Dynamic Router: Evaluates store initialization; routes to `/setup` or `/login`. |
| **Setup Wizard** | **`/setup`** | 7-step onboarding: Store identity, multi-store stock locations, database currencies, thermal receipt engine, POS shortcuts, admin setup, and backup scheduling. |
| **Sign-In** | **`/login`** | 2-step authentication: Identifier verification $\rightarrow$ Password entry with show/hide toggle. |
| **POS Terminal** | **`/pos`** | Search-first product & qty order builder, loose selling, pay now or pay on delivery, split tenders, hold/resume bills, and 80mm thermal receipt (`F1`). |
| **Order Collection** | **`/fulfillment`** | Store picker checklist (`To Collect` → `Collecting` → `Ready to Deliver` → `Delivered`) + pay-on-delivery collection (`F11`). |
| **Orders & Invoices** | **`/orders`** | Invoice history, held bills, fulfillment badges, receipt reprint, and void with automatic stock restore (`F7`). |
| **Catalog & Products** | **`/products`** | Full ERP inventory: 70/30 product workspace (`max-w-7xl`), CSV bulk import, live Code 128 barcode & QR preview, multi-store stock, and field-level audit trail. |
| **Categories** | **`/categories`** | Hierarchical categories & subcategories with inherited attributes, markup defaults, and activity log. |
| **Stock Units** | **`/units`** | Create, deactivate, migrate products between units, and safely delete unused UOMs (`F5`). |
| **Stores** | **`/stores`** | Dynamic PostgreSQL-backed store & warehouse configuration (`F6`). |
| **Settings** | **`/settings`** | Store identity, configured stores, theme toggle, and application sections shortcut directory (`F8`). |
| **Shortcuts** | **`/shortcuts`** | Dedicated PostgreSQL-backed keyboard shortcut customization & conflict detector (`F10`). |
| **System** | **`/system`** | PostgreSQL runtime status and Electron workspace diagnostics (`F9`). |
| **Dashboard** | **`/` (Post-login)** | Windows 8 Metro-style live tiles: Reorderable drag/drop sequence persisted in PostgreSQL. |
| **Backend API** | **`http://127.0.0.1:4000/graphql`** | NestJS + Mercurius GraphQL API with resolvers for Catalog, Stock, Preferences, Setup, Auth, and Dashboard. |

---

## 🎨 UI & Design Principles (Twenty CRM Model)

* **Backend-Owned Database**: The database connection (`pg`, `drizzle-orm`) resides entirely within `crm-backend`. The frontend is a pure client with zero SQL/driver bloat.
* **Reusable UI Kit (`apps/crm-ui`)**: All 21 base primitives (`Button`, `Card`, `Badge`, `Dialog`, `CustomSelect`, `Table`, `Tabs`, `GoogleIcon`) live in `@shops/crm-ui`.
* **Zero Freeform Parameter Entry**: Currencies, countries, business verticals, locations, and payment methods are loaded dynamically from PostgreSQL.
* **Crisp Minimum Border Radius**: Strict `--radius: 0.25rem` (4px) standard across all components (`rounded-md`, `rounded-sm`), completely eliminating bubbly corners.
* **Multi-Store Architecture**: Dynamic PostgreSQL-backed store locations managed via `/stores` with Redis + Zustand caching and strict DB-first queries (zero hardcoded fallbacks).
* **Automated Rule Gate**: Run `npm run verify:rules` to enforce `<= 200` lines/file, `<Button>` usage, zero `any` types, and zero hardcoded store names.

---

## ⚡ Quick Start

### 1. Environment Configuration

* **Backend Environment** (`apps/crm-backend/.env`):
  ```env
  HOST=127.0.0.1
  PORT=4000
  NODE_ENV=production
  DATABASE_URL="postgresql://postgres:postgres@localhost:5432/shop_crm"
  ```
* **Frontend Environment** (`apps/crm-frontend/.env`):
  ```env
  NEXT_PUBLIC_API_URL="http://127.0.0.1:4000/api"
  ```

### 2. Available NPM Scripts

| Command | Action |
|---|---|
| **`npm run dev`** | Builds `crm-backend` and `crm-frontend` standalone, then launches the Electron desktop app |
| **`npm run desktop:start`** | Same as `npm run dev` — launches the Electron-only standalone desktop runtime |
| **`npm run build`** | Compiles `@shops/crm-ui`, `crm-backend`, and `crm-frontend` |
| **`npm run api:dev`** | Starts NestJS API with hot reload (`nest start --watch`) on `127.0.0.1:4000` |
| **`npm run api:build`** | Compiles NestJS API to `apps/crm-backend/dist/` |
| **`npm run api:start`** | Starts compiled production NestJS API server on `127.0.0.1:4000` |
| **`npm run db:generate`** | Generates Drizzle migrations inside `crm-backend` |
| **`npm run db:push`** | Pushes schema changes directly to PostgreSQL |
| **`npm run db:studio`** | Opens Drizzle Studio browser database visualizer |
| **`npm run desktop:pack`** | Packages unpacked Electron desktop app in `dist-electron/` |
| **`npm run desktop:build`** | Builds distributable Electron installer/portable executable via `electron-builder` |
| **`npm run verify:rules`** | Enforces `AGENTS.md` rules (`<= 200` lines, `<Button>`, zero `any`, zero hardcoded store names) |
