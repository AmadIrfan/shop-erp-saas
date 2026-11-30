import { pgTable, uuid, text, timestamp, boolean, integer, index } from "drizzle-orm/pg-core";
import { storeSettings } from "./store";

// ==========================================
// STORE BACKUP SCHEDULES & CONFIGURATIONS
// ==========================================
export const backupConfigurations = pgTable(
  "backup_configurations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    storeId: uuid("store_id").references(() => storeSettings.id, { onDelete: "cascade" }),
    backupDestination: text("backup_destination").notNull().default("LOCAL_DISK"),
    destinationPath: text("destination_path").notNull().default("./backups"),
    frequency: text("frequency").notNull().default("DAILY"),
    backupTime: text("backup_time").notNull().default("22:00"),
    retentionDays: integer("retention_days").notNull().default(30),
    includeLedgers: boolean("include_ledgers").notNull().default(true),
    includeSalesHistory: boolean("include_sales_history").notNull().default(true),
    isAutoBackupEnabled: boolean("is_auto_backup_enabled").notNull().default(true),
    lastBackupAt: timestamp("last_backup_at"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("idx_backup_config_store").on(table.storeId),
  ]
);

export type BackupConfiguration = typeof backupConfigurations.$inferSelect;
export type NewBackupConfiguration = typeof backupConfigurations.$inferInsert;

