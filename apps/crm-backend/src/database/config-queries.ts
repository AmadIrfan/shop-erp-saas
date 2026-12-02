import { db } from "./index";
import {
  stockLocations,
  keyboardShortcuts,
  backupConfigurations,
  auditLogs,
  type StockLocation,
  type KeyboardShortcut,
  type BackupConfiguration,
  type NewAuditLog,
} from "./schema";
import { eq, and, asc } from "drizzle-orm";
import {
  INITIAL_STOCK_LOCATIONS,
  INITIAL_KEYBOARD_SHORTCUTS,
  INITIAL_BACKUP_CONFIGURATION,
} from "./seeds";

/**
 * Loads stock locations from database with fallback presets.
 */
export async function getDatabaseStockLocations(storeId?: string): Promise<StockLocation[]> {
  try {
    const query = storeId
      ? db
          .select()
          .from(stockLocations)
          .where(and(eq(stockLocations.storeId, storeId), eq(stockLocations.isActive, true)))
          .orderBy(asc(stockLocations.displayOrder))
      : db
          .select()
          .from(stockLocations)
          .where(eq(stockLocations.isActive, true))
          .orderBy(asc(stockLocations.displayOrder));
    const records = await query;
    if (records && records.length > 0) return records;
    return INITIAL_STOCK_LOCATIONS as unknown as StockLocation[];
  } catch {
    return INITIAL_STOCK_LOCATIONS as unknown as StockLocation[];
  }
}

/**
 * Loads POS keyboard shortcuts from database with fallback presets.
 */
export async function getDatabaseKeyboardShortcuts(storeId?: string): Promise<KeyboardShortcut[]> {
  try {
    for (const sc of INITIAL_KEYBOARD_SHORTCUTS) {
      await db
        .insert(keyboardShortcuts)
        .values({ ...sc, storeId: storeId || null })
        .onConflictDoNothing({ target: keyboardShortcuts.actionCode });
    }
    const query = storeId
      ? db
          .select()
          .from(keyboardShortcuts)
          .where(and(eq(keyboardShortcuts.storeId, storeId), eq(keyboardShortcuts.isActive, true)))
          .orderBy(asc(keyboardShortcuts.displayOrder))
      : db
          .select()
          .from(keyboardShortcuts)
          .where(eq(keyboardShortcuts.isActive, true))
          .orderBy(asc(keyboardShortcuts.displayOrder));
    const records = await query;
    if (records && records.length > 0) return records;
    return INITIAL_KEYBOARD_SHORTCUTS as unknown as KeyboardShortcut[];
  } catch {
    return INITIAL_KEYBOARD_SHORTCUTS as unknown as KeyboardShortcut[];
  }
}

/**
 * Updates a keyboard shortcut combination or enabled status.
 */
export async function updateDatabaseKeyboardShortcut(
  id: string,
  updates: { keyCombination?: string; isEnabled?: boolean }
): Promise<KeyboardShortcut | null> {
  try {
    const payload: Partial<KeyboardShortcut> = { updatedAt: new Date() };
    if (updates.keyCombination !== undefined) payload.keyCombination = updates.keyCombination.trim();
    if (updates.isEnabled !== undefined) payload.isEnabled = updates.isEnabled;

    const [updated] = await db
      .update(keyboardShortcuts)
      .set(payload)
      .where(eq(keyboardShortcuts.id, id))
      .returning();
    return updated || null;
  } catch {
    return null;
  }
}

/**
 * Resets all keyboard shortcuts back to default seed presets.
 */
export async function resetDatabaseKeyboardShortcuts(storeId?: string): Promise<KeyboardShortcut[]> {
  try {
    for (const ks of INITIAL_KEYBOARD_SHORTCUTS) {
      await db
        .update(keyboardShortcuts)
        .set({
          keyCombination: ks.keyCombination,
          isEnabled: ks.isEnabled,
          updatedAt: new Date(),
        })
        .where(eq(keyboardShortcuts.actionCode, ks.actionCode));
    }
    return await getDatabaseKeyboardShortcuts(storeId);
  } catch {
    return INITIAL_KEYBOARD_SHORTCUTS as unknown as KeyboardShortcut[];
  }
}

/**
 * Loads backup configuration from database with fallback presets.
 */
export async function getDatabaseBackupConfiguration(storeId?: string): Promise<BackupConfiguration | null> {
  try {
    const query = storeId
      ? db
          .select()
          .from(backupConfigurations)
          .where(and(eq(backupConfigurations.storeId, storeId), eq(backupConfigurations.isActive, true)))
          .limit(1)
      : db
          .select()
          .from(backupConfigurations)
          .where(eq(backupConfigurations.isActive, true))
          .limit(1);
    const records = await query;
    if (records && records.length > 0) return records[0];
    return INITIAL_BACKUP_CONFIGURATION as unknown as BackupConfiguration;
  } catch {
    return INITIAL_BACKUP_CONFIGURATION as unknown as BackupConfiguration;
  }
}

/**
 * High-performance batched bulk insert for cached audit log activities.
 */
export async function writeBatchAuditLogs(logs: NewAuditLog[]): Promise<boolean> {
  if (!logs || logs.length === 0) return true;
  try {
    await db.insert(auditLogs).values(logs);
    return true;
  } catch (err) {
    console.error("Batch audit log write failure:", err);
    return false;
  }
}

