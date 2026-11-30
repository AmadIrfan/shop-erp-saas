import { db } from "./index";
import {
  storeSettings,
  currencies,
  countries,
  paymentMethods,
  industryTemplates,
  auditLogs,
  currencyDenominations,
  customers,
  type StoreSettings,
  type Currency,
  type Country,
  type PaymentMethod,
  type IndustryTemplate,
  type CurrencyDenomination,
  type Customer,
} from "./schema";
import { eq, and, asc, desc, type SQLWrapper } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";

/**
 * Checks if the local database has been initialized with active store settings.
 */
export async function isStoreInitialized(): Promise<boolean> {
  try {
    const settings = await db
      .select()
      .from(storeSettings)
      .where(eq(storeSettings.isActive, true))
      .orderBy(desc(storeSettings.createdAt))
      .limit(1);
    if (!settings || settings.length === 0) return false;
    return Boolean(settings[0].isInitialized);
  } catch {
    return false;
  }
}

/**
 * Fetches the active store configuration from the local database.
 */
export async function getActiveStoreSettings(): Promise<StoreSettings | null> {
  try {
    const settings = await db
      .select()
      .from(storeSettings)
      .where(eq(storeSettings.isActive, true))
      .orderBy(desc(storeSettings.createdAt))
      .limit(1);
    if (!settings || settings.length === 0) return null;
    return settings[0];
  } catch {
    return null;
  }
}

/**
 * Loads all active and enabled currencies directly from the database table.
 */
export async function getDatabaseCurrencies(): Promise<Currency[]> {
  try {
    return await db
      .select()
      .from(currencies)
      .where(and(eq(currencies.isEnabled, true), eq(currencies.isActive, true)));
  } catch {
    return [];
  }
}

/**
 * Loads all active country presets directly from the database table.
 */
export async function getDatabaseCountries(): Promise<Country[]> {
  try {
    return await db.select().from(countries).where(eq(countries.isActive, true));
  } catch {
    return [];
  }
}

/**
 * Loads all active payment methods directly from the database table.
 */
export async function getDatabasePaymentMethods(): Promise<PaymentMethod[]> {
  try {
    return await db
      .select()
      .from(paymentMethods)
      .where(eq(paymentMethods.isActive, true))
      .orderBy(asc(paymentMethods.displayOrder));
  } catch {
    return [];
  }
}

/**
 * Loads all active industry templates directly from the database table.
 */
export async function getDatabaseIndustryTemplates(): Promise<IndustryTemplate[]> {
  try {
    const list = await db.select().from(industryTemplates).where(eq(industryTemplates.isActive, true));
    const priority: Record<string, number> = { HARDWARE: 1, GROCERY: 2, RETAIL: 3, ELECTRONICS: 4, PHARMACY: 5, CUSTOM: 99 };
    return list.sort((a, b) => (priority[a.code] || 50) - (priority[b.code] || 50));
  } catch {
    return [];
  }
}

/**
 * Records an audit trail log in the database.
 */
export async function logAuditEvent(action: string, performedBy: string, details?: string) {
  try {
    await db.insert(auditLogs).values({
      action,
      performedBy,
      details: details || null,
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}

/**
 * Loads active quick cash denominations directly from the database table for the active currency.
 */
export async function getDatabaseDenominations(currencyCode = "PKR"): Promise<CurrencyDenomination[]> {
  try {
    return await db
      .select()
      .from(currencyDenominations)
      .where(and(eq(currencyDenominations.currencyCode, currencyCode), eq(currencyDenominations.isActive, true)))
      .orderBy(asc(currencyDenominations.displayOrder));
  } catch {
    return [];
  }
}

/**
 * Loads all active customers for CRM & Khata ledger.
 */
export async function getDatabaseCustomers(): Promise<Customer[]> {
  try {
    return await db
      .select()
      .from(customers)
      .where(eq(customers.isActive, true))
      .orderBy(asc(customers.name));
  } catch {
    return [];
  }
}

/**
 * Universal soft delete helper: archives any table record by setting is_active = false.
 */
export interface SoftDeletableTable extends PgTable {
  id: SQLWrapper;
  isActive: SQLWrapper;
  updatedAt: SQLWrapper;
}

export async function softDeleteRecord<T extends SoftDeletableTable>(
  table: T,
  id: string
): Promise<boolean> {
  try {
    await db
      .update(table)
      .set({ isActive: false, updatedAt: new Date() } as unknown as Partial<T["$inferInsert"]>)
      .where(eq(table.id, id));
    return true;
  } catch {
    return false;
  }
}


