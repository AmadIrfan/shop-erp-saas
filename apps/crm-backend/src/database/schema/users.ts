import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  index,
} from "drizzle-orm/pg-core";
import { provenanceColumns } from "./provenance";

// ==========================================
// 1. USERS & STAFF
// ==========================================
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  pinCode: text("pin_code"),
  role: text("role").notNull().default("CASHIER"), // OWNER, MANAGER, CASHIER
  isActive: boolean("is_active").notNull().default(true),
  ...provenanceColumns,
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

// ==========================================
// 2. AUDIT & SYSTEM LOGS
// ==========================================
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    action: text("action").notNull(),
    category: text("category").notNull().default("SYSTEM"),
    performedBy: text("performed_by"),
    performedById: uuid("performed_by_id"),
    performedByName: text("performed_by_name"),
    performedByRole: text("performed_by_role"),
    source: text("source").notNull().default("MANUAL"),
    details: text("details"),
    ipAddress: text("ip_address"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_audit_logs_action_created").on(table.action, table.createdAt),
  ]
);

export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;
