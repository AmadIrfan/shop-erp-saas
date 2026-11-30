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
├── constants/           # Static text, presets, initial values
│   └── index.ts
├── types/               # TypeScript interfaces, types, enums
│   └── index.ts
├── hooks/               # Feature-specific React hooks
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
