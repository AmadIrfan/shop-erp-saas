import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  numeric,
  integer,
} from "drizzle-orm/pg-core";

// ==========================================
// 1. UNITS OF MEASURE (UOM)
// ==========================================
export const unitsOfMeasure = pgTable("units_of_measure", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull().unique(), // 'PCS', 'DOZEN', 'BOX', 'KG', 'MTR', 'FT', 'INCH', 'SHEET', 'BAG', 'LTR'
  name: text("name").notNull(),
  category: text("category").notNull(), // 'COUNT', 'WEIGHT', 'LENGTH', 'AREA', 'VOLUME', 'PACKAGING'
  symbol: text("symbol").notNull(),
  allowDecimal: boolean("allow_decimal").notNull().default(false),
  baseUnitCode: text("base_unit_code"),
  conversionFactor: numeric("conversion_factor", { precision: 10, scale: 4 }).default("1.0000"),
  displayOrder: integer("display_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type UnitOfMeasure = typeof unitsOfMeasure.$inferSelect;
export type NewUnitOfMeasure = typeof unitsOfMeasure.$inferInsert;

