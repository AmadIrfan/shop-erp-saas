import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

// ==========================================
// 1. SETUP STEPS METADATA REGISTRY
// ==========================================
export const setupSteps = pgTable(
  "setup_steps",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    stepNumber: integer("step_number").notNull().unique(),
    stepCode: text("step_code").notNull().unique(),
    title: text("title").notNull(),
    subtitle: text("subtitle").notNull(),
    icon: text("icon").notNull().default("settings"),
    displayOrder: integer("display_order").notNull().default(0),
    isRequired: boolean("is_required").notNull().default(true),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_setup_steps_number").on(table.stepNumber),
  ]
);

export type SetupStep = typeof setupSteps.$inferSelect;
export type NewSetupStep = typeof setupSteps.$inferInsert;

// ==========================================
// 2. SETUP PROGRESS & CRASH RESUME DRAFT
// ==========================================
export const setupProgress = pgTable(
  "setup_progress",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    draftKey: text("draft_key").notNull().default("default_setup_draft"),
    currentStep: integer("current_step").notNull().default(1),
    gatewayMode: text("gateway_mode").notNull().default("fresh"),
    formData: jsonb("form_data").notNull(),
    completedSteps: jsonb("completed_steps").notNull().default("[]"),
    isCompleted: boolean("is_completed").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    lastSavedAt: timestamp("last_saved_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_setup_progress_key").on(table.draftKey, table.isCompleted),
  ]
);

export type SetupProgress = typeof setupProgress.$inferSelect;
export type NewSetupProgress = typeof setupProgress.$inferInsert;

