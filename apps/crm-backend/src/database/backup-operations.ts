import { desc, eq, gt } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import {
  auditLogs, backupConfigurations, backupSnapshots, categories, customerActivities,
  customerLedger, customers, emailAccounts, keyboardShortcuts, messageLogs,
  messageTemplates, orderItems, orderPayments, orders, paymentMethods,
  productActivities, productLocationStock, products, stockLocations,
  storeSettings, taxRules, unitsOfMeasure,
} from "./schema";

export interface BackupSnapshotPayload {
  version: "2.0";
  snapshotType: "FULL" | "INCREMENTAL";
  exportedAt: string;
  sinceTimestamp: string | null;
  settingsAndConfig: {
    storeSettings: unknown[];
    taxRules: unknown[];
    paymentMethods: unknown[];
    stockLocations: unknown[];
    unitsOfMeasure: unknown[];
    keyboardShortcuts: unknown[];
    messageTemplates: unknown[];
    emailAccounts: unknown[];
    backupConfigurations: unknown[];
  };
  data: {
    categories: unknown[];
    products: unknown[];
    productLocationStock: unknown[];
    customers: unknown[];
    customerLedger: unknown[];
    orders: unknown[];
    orderItems: unknown[];
    orderPayments: unknown[];
    productActivities: unknown[];
    customerActivities: unknown[];
    messageLogs: unknown[];
    auditLogs: unknown[];
  };
}

export async function getActiveBackupConfig() {
  await ensureDatabaseAndTablesExist();
  const [cfg] = await db.select().from(backupConfigurations).where(eq(backupConfigurations.isActive, true)).limit(1);
  if (cfg) return cfg;
  const [store] = await db.select().from(storeSettings).where(eq(storeSettings.isActive, true)).limit(1);
  const [created] = await db
    .insert(backupConfigurations)
    .values({ storeId: store?.id || null, frequency: "DAILY", backupTime: "22:00", backupMode: "INCREMENTAL", encryptionEnabled: true })
    .returning();
  return created;
}

export async function exportStoreDeltaSnapshot(params: {
  mode?: "FULL" | "INCREMENTAL";
  sinceTimestamp?: Date | null;
  includeLedgers?: boolean;
  includeSalesHistory?: boolean;
}): Promise<{ payload: BackupSnapshotPayload; changedRecordsCount: number; summary: Record<string, number> }> {
  await ensureDatabaseAndTablesExist();
  const since = params.mode === "FULL" ? null : (params.sinceTimestamp ?? null);

  const [
    cfgStore, cfgTax, cfgPay, cfgLoc, cfgUnits, cfgKeys, cfgTpl, cfgEmail, cfgBkp,
    catRows, prodRows, locStockRows, custRows, ledgerRows, orderRows, itemRows, payRows,
    prodActRows, custActRows, msgRows, auditRows,
  ] = await Promise.all([
    db.select().from(storeSettings),
    db.select().from(taxRules),
    db.select().from(paymentMethods),
    db.select().from(stockLocations),
    db.select().from(unitsOfMeasure),
    db.select().from(keyboardShortcuts),
    db.select().from(messageTemplates),
    db.select({ id: emailAccounts.id, label: emailAccounts.label, provider: emailAccounts.provider, emailAddress: emailAccounts.emailAddress, smtpHost: emailAccounts.smtpHost, smtpPort: emailAccounts.smtpPort, envPasswordKey: emailAccounts.envPasswordKey, isDefault: emailAccounts.isDefault, isEnabled: emailAccounts.isEnabled, isActive: emailAccounts.isActive }).from(emailAccounts),
    db.select().from(backupConfigurations),
    since ? db.select().from(categories).where(gt(categories.updatedAt, since)) : db.select().from(categories),
    since ? db.select().from(products).where(gt(products.updatedAt, since)) : db.select().from(products),
    since ? db.select().from(productLocationStock).where(gt(productLocationStock.updatedAt, since)) : db.select().from(productLocationStock),
    since ? db.select().from(customers).where(gt(customers.updatedAt, since)) : db.select().from(customers),
    params.includeLedgers === false ? Promise.resolve([]) : (since ? db.select().from(customerLedger).where(gt(customerLedger.updatedAt, since)) : db.select().from(customerLedger)),
    params.includeSalesHistory === false ? Promise.resolve([]) : (since ? db.select().from(orders).where(gt(orders.updatedAt, since)) : db.select().from(orders)),
    params.includeSalesHistory === false ? Promise.resolve([]) : (since ? db.select().from(orderItems).where(gt(orderItems.updatedAt, since)) : db.select().from(orderItems)),
    params.includeSalesHistory === false ? Promise.resolve([]) : (since ? db.select().from(orderPayments).where(gt(orderPayments.createdAt, since)) : db.select().from(orderPayments)),
    since ? db.select().from(productActivities).where(gt(productActivities.createdAt, since)) : db.select().from(productActivities),
    since ? db.select().from(customerActivities).where(gt(customerActivities.createdAt, since)) : db.select().from(customerActivities),
    since ? db.select().from(messageLogs).where(gt(messageLogs.createdAt, since)) : db.select().from(messageLogs),
    since ? db.select().from(auditLogs).where(gt(auditLogs.createdAt, since)) : db.select().from(auditLogs),
  ]);

  const summary: Record<string, number> = {
    categories: catRows.length,
    products: prodRows.length,
    customers: custRows.length,
    orders: orderRows.length,
    ledger: ledgerRows.length,
    activities: prodActRows.length + custActRows.length + auditRows.length,
    settings: cfgStore.length + cfgTax.length + cfgPay.length + cfgLoc.length + cfgUnits.length + cfgKeys.length + cfgTpl.length,
  };
  const changedRecordsCount = catRows.length + prodRows.length + locStockRows.length + custRows.length + ledgerRows.length + orderRows.length + itemRows.length + payRows.length + prodActRows.length + custActRows.length + msgRows.length + auditRows.length;

  return {
    payload: {
      version: "2.0",
      snapshotType: since ? "INCREMENTAL" : "FULL",
      exportedAt: new Date().toISOString(),
      sinceTimestamp: since ? since.toISOString() : null,
      settingsAndConfig: {
        storeSettings: cfgStore, taxRules: cfgTax, paymentMethods: cfgPay, stockLocations: cfgLoc,
        unitsOfMeasure: cfgUnits, keyboardShortcuts: cfgKeys, messageTemplates: cfgTpl,
        emailAccounts: cfgEmail, backupConfigurations: cfgBkp,
      },
      data: {
        categories: catRows, products: prodRows, productLocationStock: locStockRows, customers: custRows,
        customerLedger: ledgerRows, orders: orderRows, orderItems: itemRows, orderPayments: payRows,
        productActivities: prodActRows, customerActivities: custActRows, messageLogs: msgRows, auditLogs: auditRows,
      },
    },
    changedRecordsCount,
    summary,
  };
}

export async function listBackupSnapshots() {
  await ensureDatabaseAndTablesExist();
  return await db.select().from(backupSnapshots).orderBy(desc(backupSnapshots.createdAt)).limit(50);
}
