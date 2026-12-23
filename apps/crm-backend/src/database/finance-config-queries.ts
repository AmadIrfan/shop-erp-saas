import { asc, desc, eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { auditLogs, currencies, paymentMethods, storeSettings, taxRules } from "./schema";

export interface FinanceActor {
  id?: string;
  name?: string;
  role?: string;
}

async function logFinanceAudit(action: string, details: string, actor?: FinanceActor) {
  await db.insert(auditLogs).values({
    action,
    category: "SETTINGS",
    performedBy: actor?.name || "Admin",
    performedById: actor?.id || null,
    performedByName: actor?.name || "Admin",
    performedByRole: actor?.role || "ADMIN",
    source: "MANUAL",
    details,
  });
}

export async function getAllTaxRules() {
  await ensureDatabaseAndTablesExist();
  const list = await db
    .select()
    .from(taxRules)
    .where(eq(taxRules.isActive, true))
    .orderBy(desc(taxRules.isDefault), asc(taxRules.name));

  // Self-heal if multiple active tax rules were marked default in older setup runs
  const defaults = list.filter((t) => t.isDefault);
  if (defaults.length > 1) {
    const [, ...extras] = defaults;
    for (const extra of extras) {
      await db.update(taxRules).set({ isDefault: false, updatedAt: new Date() }).where(eq(taxRules.id, extra.id));
      extra.isDefault = false;
    }
  }
  return list;
}

export async function saveTaxRule(input: {
  id?: string;
  name: string;
  rate: string;
  isInclusive: boolean;
  isDefault: boolean;
  performedBy?: FinanceActor;
}) {
  await ensureDatabaseAndTablesExist();
  const cleanName = input.name.trim();
  const cleanRate = (Number(input.rate) || 0).toFixed(2);
  if (!cleanName) throw new Error("Tax rule name is required.");

  if (input.isDefault) {
    await db.update(taxRules).set({ isDefault: false, updatedAt: new Date() });
  }

  if (input.id) {
    const [updated] = await db
      .update(taxRules)
      .set({ name: cleanName, rate: cleanRate, isInclusive: input.isInclusive, isDefault: input.isDefault, updatedAt: new Date() })
      .where(eq(taxRules.id, input.id))
      .returning();
    await logFinanceAudit("TAX_RULE_UPDATED", `Updated tax rule ${cleanName} (${cleanRate}%)`, input.performedBy);
    return updated;
  }

  const [created] = await db
    .insert(taxRules)
    .values({ name: cleanName, rate: cleanRate, isInclusive: input.isInclusive, isDefault: input.isDefault, isActive: true })
    .returning();
  await logFinanceAudit("TAX_RULE_CREATED", `Created tax rule ${cleanName} (${cleanRate}%)`, input.performedBy);
  return created;
}

export async function deleteTaxRule(id: string, performedBy?: FinanceActor) {
  await ensureDatabaseAndTablesExist();
  const [existing] = await db.select().from(taxRules).where(eq(taxRules.id, id)).limit(1);
  if (!existing) throw new Error("Tax rule not found.");
  if (existing.isDefault) throw new Error("Cannot delete the default tax rule. Set another rule as default first.");

  const [updated] = await db.update(taxRules).set({ isActive: false, updatedAt: new Date() }).where(eq(taxRules.id, id)).returning();
  await logFinanceAudit("TAX_RULE_DELETED", `Removed tax rule ${existing.name}`, performedBy);
  return updated;
}

export async function getAllCurrencies() {
  await ensureDatabaseAndTablesExist();
  return await db.select().from(currencies).where(eq(currencies.isActive, true)).orderBy(desc(currencies.isDefault), asc(currencies.code));
}

export async function updateCurrencyConfig(input: {
  id: string;
  isEnabled?: boolean;
  isDefault?: boolean;
  symbolPlacement?: string;
  decimalPlaces?: number;
  performedBy?: FinanceActor;
}) {
  await ensureDatabaseAndTablesExist();
  const [existing] = await db.select().from(currencies).where(eq(currencies.id, input.id)).limit(1);
  if (!existing) throw new Error("Currency not found.");
  if (input.isEnabled === false && existing.isDefault) {
    throw new Error("Cannot disable the default currency.");
  }

  if (input.isDefault) {
    await db.update(currencies).set({ isDefault: false, updatedAt: new Date() });
  }

  const [updated] = await db
    .update(currencies)
    .set({
      isEnabled: input.isDefault ? true : (input.isEnabled ?? existing.isEnabled),
      isDefault: input.isDefault ?? existing.isDefault,
      symbolPlacement: input.symbolPlacement ?? existing.symbolPlacement,
      decimalPlaces: input.decimalPlaces ?? existing.decimalPlaces,
      updatedAt: new Date(),
    })
    .where(eq(currencies.id, input.id))
    .returning();

  if (input.isDefault) {
    await db
      .update(storeSettings)
      .set({ currencyCode: updated.code, currencySymbol: updated.symbol, updatedAt: new Date() })
      .where(eq(storeSettings.isActive, true));
  }

  await logFinanceAudit("CURRENCY_UPDATED", `Updated currency ${updated.code} (default=${updated.isDefault}, enabled=${updated.isEnabled})`, input.performedBy);
  return updated;
}

export async function getAllPaymentMethods() {
  await ensureDatabaseAndTablesExist();
  return await db.select().from(paymentMethods).where(eq(paymentMethods.isActive, true)).orderBy(asc(paymentMethods.displayOrder), asc(paymentMethods.displayName));
}

export async function savePaymentMethod(input: {
  id?: string;
  code: string;
  displayName: string;
  icon: string;
  isEnabled: boolean;
  allowsChange: boolean;
  requiresReference: boolean;
  requiresCustomerReference: boolean;
  surchargePercentage: string;
  minTransactionAmount: string;
  displayOrder: number;
  performedBy?: FinanceActor;
}) {
  await ensureDatabaseAndTablesExist();
  const cleanCode = input.code.trim().toUpperCase().replace(/\s+/g, "_");
  const cleanName = input.displayName.trim();
  if (!cleanCode || !cleanName) throw new Error("Code and display name are required.");

  const payload = {
    code: cleanCode,
    displayName: cleanName,
    icon: input.icon || "payments",
    isEnabled: input.isEnabled,
    allowsChange: input.allowsChange,
    requiresReference: input.requiresReference,
    requiresCustomerReference: input.requiresCustomerReference,
    surchargePercentage: (Number(input.surchargePercentage) || 0).toFixed(2),
    minTransactionAmount: (Number(input.minTransactionAmount) || 0).toFixed(2),
    displayOrder: Number(input.displayOrder) || 0,
    updatedAt: new Date(),
  };

  if (input.id) {
    const [updated] = await db.update(paymentMethods).set(payload).where(eq(paymentMethods.id, input.id)).returning();
    await logFinanceAudit("PAYMENT_METHOD_UPDATED", `Updated payment method ${cleanName} (${cleanCode})`, input.performedBy);
    return updated;
  }

  const [created] = await db.insert(paymentMethods).values({ ...payload, isActive: true }).returning();
  await logFinanceAudit("PAYMENT_METHOD_CREATED", `Created payment method ${cleanName} (${cleanCode})`, input.performedBy);
  return created;
}

export async function togglePaymentMethod(id: string, isEnabled: boolean, performedBy?: FinanceActor) {
  await ensureDatabaseAndTablesExist();
  if (!isEnabled) {
    const enabledList = await db.select().from(paymentMethods).where(eq(paymentMethods.isEnabled, true));
    if (enabledList.length <= 1 && enabledList.some((m) => m.id === id)) {
      throw new Error("At least one payment method must remain enabled for POS checkout.");
    }
  }
  const [updated] = await db.update(paymentMethods).set({ isEnabled, updatedAt: new Date() }).where(eq(paymentMethods.id, id)).returning();
  if (!updated) throw new Error("Payment method not found.");
  await logFinanceAudit("PAYMENT_METHOD_TOGGLED", `${isEnabled ? "Enabled" : "Disabled"} payment method ${updated.displayName}`, performedBy);
  return updated;
}
