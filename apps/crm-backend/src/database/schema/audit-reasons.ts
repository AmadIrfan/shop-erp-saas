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
// AUDIT & STOCK ADJUSTMENT REASONS REGISTRY
// ==========================================
export const auditReasons = pgTable(
  "audit_reasons",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: text("code").notNull().unique(),
    name: text("name").notNull(),
    category: text("category").notNull().default("PRICE"), // 'PRICE' | 'STOCK' | 'TRANSFER' | 'VOID' | 'RETURN' | 'GENERAL'
    requiresNote: boolean("requires_note").notNull().default(false),
    displayOrder: integer("display_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_audit_reasons_cat_active").on(table.category, table.isActive),
    index("idx_audit_reasons_order").on(table.displayOrder),
  ]
);

export type AuditReason = typeof auditReasons.$inferSelect;
export type NewAuditReason = typeof auditReasons.$inferInsert;

