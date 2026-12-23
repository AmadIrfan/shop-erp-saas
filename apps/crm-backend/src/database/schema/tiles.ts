import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  index,
} from "drizzle-orm/pg-core";

// ==========================================
// DASHBOARD METRO TILES REGISTRY (Twenty CRM Model)
// ==========================================
export const dashboardTiles = pgTable(
  "dashboard_tiles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tileCode: text("tile_code").notNull().unique(),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    icon: text("icon").notNull().default("dashboard"),
    color: text("color").notNull().default("blue"),
    size: text("size").notNull().default("standard"), // 'standard' | 'wide' | 'WxH'
    colSpan: integer("col_span").notNull().default(1),
    rowSpan: integer("row_span").notNull().default(1),
    route: text("route").notNull(),
    metricKey: text("metric_key"),
    badgeType: text("badge_type").notNull().default("none"), // 'counter' | 'currency' | 'none'
    hotkey: text("hotkey"),
    requiredRole: text("required_role").notNull().default("CASHIER"),
    displayOrder: integer("display_order").notNull().default(0),
    isSystem: boolean("is_system").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_dashboard_tiles_order").on(table.displayOrder),
    index("idx_dashboard_tiles_active").on(table.isActive),
  ]
);

export type DashboardTile = typeof dashboardTiles.$inferSelect;
export type NewDashboardTile = typeof dashboardTiles.$inferInsert;

