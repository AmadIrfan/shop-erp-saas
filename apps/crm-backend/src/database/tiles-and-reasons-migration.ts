import type { Client } from "pg";

const CREATE_TILES_AND_REASONS_SQL = `
CREATE TABLE IF NOT EXISTS "dashboard_tiles" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "tile_code" text NOT NULL UNIQUE,
  "title" text NOT NULL,
  "subtitle" text,
  "icon" text NOT NULL DEFAULT 'dashboard',
  "color" text NOT NULL DEFAULT 'blue',
  "size" text NOT NULL DEFAULT 'standard',
  "col_span" integer NOT NULL DEFAULT 1,
  "row_span" integer NOT NULL DEFAULT 1,
  "route" text NOT NULL,
  "metric_key" text,
  "badge_type" text NOT NULL DEFAULT 'none',
  "hotkey" text,
  "required_role" text NOT NULL DEFAULT 'CASHIER',
  "display_order" integer NOT NULL DEFAULT 0,
  "is_system" boolean NOT NULL DEFAULT false,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "idx_dashboard_tiles_order" ON "dashboard_tiles"("display_order");
CREATE INDEX IF NOT EXISTS "idx_dashboard_tiles_active" ON "dashboard_tiles"("is_active");

CREATE TABLE IF NOT EXISTS "audit_reasons" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "code" text NOT NULL UNIQUE,
  "name" text NOT NULL,
  "category" text NOT NULL DEFAULT 'PRICE',
  "requires_note" boolean NOT NULL DEFAULT false,
  "display_order" integer NOT NULL DEFAULT 0,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "idx_audit_reasons_cat_active" ON "audit_reasons"("category", "is_active");
CREATE INDEX IF NOT EXISTS "idx_audit_reasons_order" ON "audit_reasons"("display_order");
`;

export const INITIAL_TILES = [
  { code: "products", title: "Products Catalog", subtitle: "Inventory Items, Barcodes & SKUs", icon: "inventory_2", color: "amber", size: "wide", route: "/products", metricKey: "totalProducts", badgeType: "counter", hotkey: "F2", order: 1, active: true },
  { code: "categories", title: "Categories", subtitle: "Store Verticals & Groups", icon: "category", color: "orange", size: "standard", route: "/categories", metricKey: "totalCategories", badgeType: "counter", hotkey: "F3", order: 2, active: true },
  { code: "units", title: "Stock Units", subtitle: "Manage & Migrate Units", icon: "straighten", color: "cyan", size: "standard", route: "/units", hotkey: "F5", order: 3, active: true },
  { code: "godowns", title: "Stores & Locations", subtitle: "Configure Dynamic Stores", icon: "storefront", color: "teal", size: "standard", route: "/stores", metricKey: "godownCount", badgeType: "counter", hotkey: "F6", order: 4, active: true },
  { code: "settings", title: "Store Settings", subtitle: "Store Identity, Stores & Theme", icon: "settings", color: "slate", size: "standard", route: "/settings", hotkey: "F8", order: 4, active: true },
  { code: "system", title: "System & Diagnostics", subtitle: "PostgreSQL & Runtime Info", icon: "dns", color: "indigo", size: "standard", route: "/system", hotkey: "F9", order: 4, active: true },
  { code: "hotkeys", title: "Keyboard Shortcuts", subtitle: "Customize All App Hotkeys", icon: "keyboard", color: "fuchsia", size: "standard", route: "/shortcuts", metricKey: "activeHotkeysCount", badgeType: "counter", hotkey: "F10", order: 5, active: true },
  { code: "pos_terminal", title: "Launch POS Terminal", subtitle: "Billing Counter & Barcode Scanner", icon: "point_of_sale", color: "blue", size: "wide", route: "/pos", hotkey: "F1", order: 6, active: true },
  { code: "today_sales", title: "Today's Invoices", subtitle: "Completed Sales & Revenue", icon: "payments", color: "emerald", size: "wide", route: "/orders", metricKey: "todayRevenue", badgeType: "currency", hotkey: "F7", order: 7, active: true },
  { code: "orders_status", title: "Order Status", subtitle: "Hold & Pending Bills", icon: "receipt_long", color: "cyan", size: "standard", route: "/orders", metricKey: "todayOrdersCount", badgeType: "counter", order: 8, active: true },
  { code: "fulfillment", title: "Order Collection", subtitle: "Pick Items & Ready to Deliver", icon: "local_shipping", color: "teal", size: "standard", route: "/fulfillment", hotkey: "F11", order: 9, active: true },
  { code: "low_stock", title: "Low Stock Alert", subtitle: "Below Reorder Threshold", icon: "warning", color: "crimson", size: "standard", route: "/inventory/low-stock", metricKey: "lowStockCount", badgeType: "counter", hotkey: "Alt+L", order: 10, active: true },
  { code: "khata", title: "Customers", subtitle: "Directory & Linked Invoices", icon: "group", color: "violet", size: "standard", route: "/customers", metricKey: "totalCustomers", badgeType: "counter", hotkey: "Alt+K", order: 11, active: true },
  { code: "customer_credit", title: "Customer Credit Due", subtitle: "Pending Account Receivables", icon: "account_balance_wallet", color: "amber", size: "standard", route: "/customers", metricKey: "totalKhataBalance", badgeType: "currency", order: 12, active: true },
  { code: "reports", title: "Daily Reports", subtitle: "Z-Report & Sales Ledger", icon: "analytics", color: "indigo", size: "wide", route: "/reports", hotkey: "Alt+Z", order: 13, active: true },
  { code: "system_logs", title: "System Logs", subtitle: "Exceptions, Errors & Traces", icon: "terminal", color: "slate", size: "standard", route: "/settings/logs", hotkey: "Alt+G", order: 14, active: true },
  { code: "messages", title: "Messages & Alerts", subtitle: "System Notices & Shifts", icon: "notifications", color: "cyan", size: "standard", route: "/messages", metricKey: "unreadMessagesCount", badgeType: "counter", order: 13, active: false },
  { code: "printer", title: "Thermal Printer", subtitle: "80mm ESC/POS Active", icon: "print", color: "teal", size: "standard", route: "/settings/printer", metricKey: "isPrinterConnected", badgeType: "status", order: 14, active: false },
  { code: "backups", title: "Cloud & Local Backup", subtitle: "Encrypted Daily & Delta Sync", icon: "backup", color: "emerald", size: "standard", route: "/settings/backups", metricKey: "isBackupConfigured", badgeType: "status", hotkey: "Alt+B", order: 15, active: true },
];

export const INITIAL_AUDIT_REASONS = [
  { code: "SUPPLIER_PRICE_INC", name: "Wholesale supplier price increase", category: "PRICE", order: 1 },
  { code: "SUPPLIER_PRICE_DEC", name: "Supplier price drop / discount", category: "PRICE", order: 2 },
  { code: "PHYSICAL_AUDIT_ADJ", name: "Physical store audit count adjustment", category: "STOCK", order: 3 },
  { code: "FACTORY_REPLENISH", name: "Stock replenishment from factory", category: "STOCK", order: 4 },
  { code: "DEFECTIVE_REMOVAL", name: "Defective item removal", category: "STOCK", order: 5 },
  { code: "SPEC_CORRECTION", name: "Product specification / dimensions correction", category: "GENERAL", order: 6 },
  { code: "INTER_GODOWN_TRANSFER", name: "Inter-store stock transfer", category: "TRANSFER", order: 7 },
  { code: "CUSTOMER_RETURN", name: "Customer product return / exchange", category: "RETURN", order: 8 },
];

export async function ensureTilesAndReasonsTablesAndSeeds(client: Client): Promise<void> {
  await client.query(CREATE_TILES_AND_REASONS_SQL);
  await client.query(`
    ALTER TABLE "dashboard_tiles" ADD COLUMN IF NOT EXISTS "col_span" integer NOT NULL DEFAULT 1;
    ALTER TABLE "dashboard_tiles" ADD COLUMN IF NOT EXISTS "row_span" integer NOT NULL DEFAULT 1;
  `);

  for (const t of INITIAL_TILES) {
    await client.query(
      `INSERT INTO dashboard_tiles (tile_code, title, subtitle, icon, color, size, route, metric_key, badge_type, hotkey, display_order, is_system, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, true, $12)
       ON CONFLICT (tile_code) DO UPDATE SET
         title = EXCLUDED.title, subtitle = EXCLUDED.subtitle, icon = EXCLUDED.icon,
         color = EXCLUDED.color, size = EXCLUDED.size, route = EXCLUDED.route,
         metric_key = EXCLUDED.metric_key, badge_type = EXCLUDED.badge_type, hotkey = EXCLUDED.hotkey,
         is_active = EXCLUDED.is_active`,
      [t.code, t.title, t.subtitle, t.icon, t.color, t.size, t.route, t.metricKey || null, t.badgeType || "none", t.hotkey || null, t.order, t.active]
    );
  }

  for (const r of INITIAL_AUDIT_REASONS) {
    await client.query(
      `INSERT INTO audit_reasons (code, name, category, display_order, is_active)
       VALUES ($1, $2, $3, $4, true)
       ON CONFLICT (code) DO UPDATE SET
         name = EXCLUDED.name, category = EXCLUDED.category, display_order = EXCLUDED.display_order`,
      [r.code, r.name, r.category, r.order]
    );
  }
}

