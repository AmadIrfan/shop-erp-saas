import { pgTable, uuid, text, timestamp, boolean, integer, index } from "drizzle-orm/pg-core";
import { storeSettings } from "./store";

// ==========================================
// POS CASHIER KEYBOARD SHORTCUTS & HOTKEYS
// ==========================================
export const keyboardShortcuts = pgTable(
  "keyboard_shortcuts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    storeId: uuid("store_id").references(() => storeSettings.id, { onDelete: "cascade" }),
    actionCode: text("action_code").notNull(),
    actionName: text("action_name").notNull(),
    keyCombination: text("key_combination").notNull(),
    category: text("category").notNull().default("BILLING"),
    isEnabled: boolean("is_enabled").notNull().default(true),
    displayOrder: integer("display_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_keyboard_shortcuts_store_action").on(table.storeId, table.actionCode),
  ]
);

export type KeyboardShortcut = typeof keyboardShortcuts.$inferSelect;
export type NewKeyboardShortcut = typeof keyboardShortcuts.$inferInsert;

