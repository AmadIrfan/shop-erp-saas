# 🏛️ System Architecture & Engineering Standards

## 1. Architectural Philosophy
The **Shop POS / CRM** monorepo is engineered using a **Feature-Based Architecture** paired with **Local Store Autonomy (Zero Hardcoding)**, **SOLID Object-Oriented Principles**, **Client-Server Separation**, and strict maintainability standards inspired by the **Twenty CRM** multi-tier model.

---

## 2. Monorepo Organization
```text
shops-app/
├── apps/
│   ├── crm-frontend/                # Next.js 16 + React 19 + Electron Desktop POS Client
│   │   ├── app/                     # Thin App Router pages (< 50 lines each)
│   │   │   ├── shell/page.tsx       # Frameless Electron multi-tab header (72px WebContentsView host)
│   │   │   ├── page.tsx             # Root router redirect (/setup, /login, or dashboard)
│   │   │   ├── setup/page.tsx       # Full-Page Multi-Step Store Setup Wizard
│   │   │   ├── login/page.tsx       # Amazon-Style Two-Step Sign-In
│   │   │   ├── forgot-password/     # Password Recovery & Assistance
│   │   │   ├── pos/page.tsx         # POS Terminal: Search & Qty Builder, Loose/Partial Sale & Split Tenders (F1)
│   │   │   ├── fulfillment/page.tsx # Order Collection & Delivery Queue (F11)
│   │   │   ├── orders/page.tsx      # Orders & Invoices History, Partial Installments & Receipts (F7)
│   │   │   ├── products/page.tsx    # Inventory & Catalog Workspace (F2)
│   │   │   ├── inventory/low-stock/ # Low Stock Alerts, Warehouse Comparison & Restock (Alt+L)
│   │   │   ├── reports/page.tsx     # Daily Sales & End-of-Day Z-Report Analytics (Alt+Z)
│   │   │   ├── customers/           # Customers Directory (Alt+K) & Customer 360° Ledger Workspace
│   │   │   ├── suppliers/           # Suppliers Directory (Alt+V) & Vendor Ledger (/suppliers/[id])
│   │   │   ├── purchases/           # Purchase Orders, Stock Receiving & Payables (Alt+U)
│   │   │   ├── categories/page.tsx  # Category Hierarchy & Activity View (F3)
│   │   │   ├── units/page.tsx       # Stock Units & Migration Manager (F5)
│   │   │   ├── stores/page.tsx      # Dynamic Store Locations Manager (F6)
│   │   │   ├── settings/            # Unified Settings Hub (/taxes, /payments, /templates, /backups, /whatsapp, /email, /sms, /print, /devices, /activity...) (F8)
│   │   │   ├── shortcuts/page.tsx   # Keyboard Shortcut Customization (F10)
│   │   │   └── system/page.tsx      # System Status (PostgreSQL) & Diagnostics (F9)
│   │   │
│   │   ├── features/                # Domain-driven feature modules
│   │   │   ├── products/            # Catalog, 1-value table, bulk archive, detail & price graph
│   │   │   ├── inventory/           # Low stock alerts, warehouse restock & inter-warehouse transfer
│   │   │   ├── reports/             # Date-range Z-Report, tender breakdown, CSV export & print
│   │   │   ├── customers/           # Customer 360°, previous pending bills, ledger & installment collection
│   │   │   ├── purchasing/          # Suppliers directory, vendor ledger, PO lifecycle & stock receiving
│   │   │   ├── tour/                # Interactive spotlight guided tours persisted per user in DB
│   │   │   ├── messaging/           # WhatsApp/SMS/Email composer, DB templates & optional PDF
│   │   │   ├── backups/             # Encrypted incremental backups, Google/Supabase OAuth & restore
│   │   │   ├── units/               # Stock unit CRUD, deactivation & product migration
│   │   │   ├── stores/              # Dynamic multi-store locations CRUD
│   │   │   ├── settings/            # Store identity, taxes, payments, print, devices & activity
│   │   │   ├── shortcuts/           # PostgreSQL-backed custom hotkey management
│   │   │   ├── dashboard/           # Windows 8 Metro live tiles & widget reordering
│   │   │   ├── setup/               # Onboarding wizard, multi-store setup, backup
│   │   │   └── auth/                # Sign-in, PIN-based password reset, sessions
│   │   │
│   │   ├── lib/                     # apiClient (GraphQL fetch facade), toast, error handlers
│   │   ├── types/                   # Pure domain contracts & Electron IPC types
│   │   ├── electron/                # Frameless Electron main, backend/server/window managers
│   │   ├── proxy.ts                 # Per-launch Electron token guard (blocks browser access)
│   │   └── package.json             # Workspace: crm-frontend
│   │
│   ├── crm-backend/                 # NestJS 11 Fastify + Mercurius GraphQL + PostgreSQL
│   │   ├── src/database/            # Drizzle Schemas, Migrations, Provenance, Seeds, Postgres Pool
│   │   ├── src/modules/             # GraphQL Resolvers & Services + MediaController (/media)
│   │   ├── src/common/              # HttpExceptionFilter, HealthController (/health), app-paths.ts (APP_DATA_DIR)
│   │   ├── src/__tests__/           # Vitest unit tests (POS, Ledger, Backup Crypto, Env)
│   │   ├── drizzle.config.ts        # Drizzle Kit configuration
│   │   └── package.json             # Workspace: crm-backend
│   │
│   └── crm-ui/                      # Design System & UI Kit (@shops/crm-ui - Twenty CRM Model)
│       ├── src/components/          # 21 UI Primitives (Button, Card, Dialog, Table, Toast...)
│       ├── src/lib/utils.ts         # cn() class merger
│       ├── src/index.ts             # Public component barrel export
│       └── package.json             # Workspace: @shops/crm-ui
│
├── docs/                            # Architecture, database schema, milestone progress
├── AGENTS.md                        # Mandatory coding standards (<= 200 lines, zero any)
├── package.json                     # Monorepo root configuration ("workspaces": ["apps/*"])
└── turbo.json                       # Turborepo task pipelines
```

---

## 3. Communication Architecture: Client-Server Model

```mermaid
graph TD
    subgraph "apps/crm-frontend (Desktop POS)"
        PAGE["React 19 View Components"]
        ACTIONS["Dedicated Feature Actions (handlers/)"]
        API_CLIENT["apiClient (HTTP Fetch Facade)"]
    end

    subgraph "apps/crm-backend (NestJS Fastify + Mercurius)"
        CONTROLLER["GraphQL Resolvers (/graphql)"]
        SERVICES["Domain Services (Catalog, Stock, Setup)"]
        REPOS["Domain Repositories (Drizzle ORM)"]
        DB_POOL["PostgreSQL Connection Pool"]
    end

    subgraph "apps/crm-ui (Design System)"
        UI_KIT["@shops/crm-ui Primitives"]
    end

    subgraph "Infrastructure"
        PG[("🐘 PostgreSQL 18 Local Database")]
    end

    PAGE --> ACTIONS
    PAGE -.->|Imports UI Primitives| UI_KIT
    ACTIONS --> API_CLIENT
    API_CLIENT -->|GraphQL POST 127.0.0.1:4000/graphql| CONTROLLER
    CONTROLLER --> SERVICES
    SERVICES --> REPOS
    REPOS --> DB_POOL
    DB_POOL --> PG
```

---

## 4. Key Architectural Standards (AGENTS.md)
1. **Strict File Size Limit**: Every single file must strictly remain $\le 200$ lines.
2. **One Component Per File**: Each `.tsx` file exports exactly one primary React component.
3. **Zero `any` Types**: Strict TypeScript interfaces, discriminated unions, and generic parameters only.
4. **Single `useState` Rule**: In UI components, declare strictly one `useState` with a typed nested state object.
5. **Separation of Handlers**: Action/event handlers (`handleSave`, `handleDelete`, `handleMoveTileUp`) reside in dedicated `handlers/` hooks.
6. **Backend-Owned Database**: The PostgreSQL connection and Drizzle ORM reside exclusively in `crm-backend`.
7. **Crisp Minimal Border Radius**: Enterprise `--radius: 0.25rem` (4px) standard; large bubble radiuses are forbidden.
8. **Caching & State Management**:
   - **Backend (`RedisCacheService`)**: `ioredis` caching for `catalog:metadata`, `catalog:categories:*`, `catalog:products:*`, and `pos:metadata` (default tax rules, locations, currencies, payment methods) with automatic in-memory TTL fallback when Redis is unavailable locally, invalidated on all catalog, POS, and preference/tax writes (`PosModule` & `PreferencesModule`).
   - **Frontend (`useCatalogStore`)**: Zustand store with `localStorage` persistence caching `storeConfig`, `categories`, `units`, `stockLocations`, and `auditReasons` with zero hardcoded store names.
   - **Settings Shell (`app/(dashboard)/settings/layout.tsx`)**: Full-viewport (`100vw`, `h-[calc(100vh-4.5rem)]`) container with independently scrollable sidebar and settings content pane.
9. **3NF Normalization & Audit Trail**: Product media (`product_images`) and measurements (`product_measurements`) are normalized into 1:N relational tables, and `catalog-audit-diff.ts` records field-by-field diffs for every creation and update.
10. **Strict DB-First & Automated Rule Gate**: Zero hardcoded fallback arrays in UI components; all tiles, shortcuts, audit reasons, and store settings load strictly from PostgreSQL, enforced via `npm run verify:rules`.
