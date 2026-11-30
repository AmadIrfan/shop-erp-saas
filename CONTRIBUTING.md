# Contributing to Shop POS

Thank you for contributing to Shop POS! We welcome code contributions, bug reports, and documentation improvements.

## Code Standards & Architecture (AGENTS.md)

All contributors must adhere to the core architectural principles defined in `AGENTS.md`:

1. **Strict Maximum 200 Lines Per File**: No file may exceed 200 lines. Extract subcomponents or utility functions whenever a file approaches 180-200 lines.
2. **1 Component Per File**: Each file must export exactly one primary React component.
3. **Strict Zero `any`**: TypeScript `any` is strictly prohibited. Use strict interfaces, generics, or type narrowing.
4. **Minimal Enterprise Border Radius**: Use crisp `--radius: 0.25rem` (4px), `rounded-md`, or `rounded-sm`. Never use large bubbly radiuses (`rounded-2xl`, `rounded-full` except for avatars).
5. **Database-Driven Selectables**: Business entities (currencies, countries, payment tenders, industry templates) must load from PostgreSQL (`@shops/db`).
6. **Feature-Based Architecture**: Code is organized by domain in `features/<feature-name>/`.

## Development Workflow

1. **Fork and Clone**:
   ```bash
   git clone https://github.com/<your-username>/shops-app.git
   cd shops-app
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Start Development**:
   ```bash
   npm run dev
   ```
4. **Verify Standards Before Submitting PR**:
   ```bash
   npx tsc --noEmit -p packages/db/tsconfig.json
   npx tsc --noEmit -p apps/shop-crm/tsconfig.json
   npm run lint
   ```

