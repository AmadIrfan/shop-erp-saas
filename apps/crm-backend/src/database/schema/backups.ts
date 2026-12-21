import { pgTable, uuid, text, timestamp, boolean, integer, jsonb, index } from "drizzle-orm/pg-core";
import { storeSettings } from "./store";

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
    cloudProvider: text("cloud_provider").notNull().default("LOCAL_ONLY"),
    supabaseUrl: text("supabase_url"),
    supabaseBucket: text("supabase_bucket").notNull().default("shop-backups"),
    cloudAccountEmail: text("cloud_account_email"),
    cloudUserId: text("cloud_user_id"),
    backupMode: text("backup_mode").notNull().default("INCREMENTAL"),
    encryptionEnabled: boolean("encryption_enabled").notNull().default(true),
    lastBackupAt: timestamp("last_backup_at"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [index("idx_backup_config_store").on(table.storeId)]
);

export type BackupConfiguration = typeof backupConfigurations.$inferSelect;
export type NewBackupConfiguration = typeof backupConfigurations.$inferInsert;

export const backupSnapshots = pgTable(
  "backup_snapshots",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    storeId: uuid("store_id").references(() => storeSettings.id, { onDelete: "cascade" }),
    fileName: text("file_name").notNull(),
    snapshotType: text("snapshot_type").notNull().default("INCREMENTAL"),
    isEncrypted: boolean("is_encrypted").notNull().default(true),
    destination: text("destination").notNull().default("LOCAL"),
    cloudPath: text("cloud_path"),
    fileSizeBytes: integer("file_size_bytes").notNull().default(0),
    changedRecordsCount: integer("changed_records_count").notNull().default(0),
    sinceTimestamp: timestamp("since_timestamp"),
    recordSummary: jsonb("record_summary").$type<Record<string, number>>().default({}),
    status: text("status").notNull().default("SUCCESS"),
    errorMessage: text("error_message"),
    triggeredByName: text("triggered_by_name").notNull().default("System"),
    triggeredByRole: text("triggered_by_role").notNull().default("SYSTEM"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("idx_backup_snapshots_store_created").on(table.storeId, table.createdAt)]
);

export type BackupSnapshot = typeof backupSnapshots.$inferSelect;
export type NewBackupSnapshot = typeof backupSnapshots.$inferInsert;
