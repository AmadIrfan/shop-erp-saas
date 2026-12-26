import { asc, desc, eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { getOrderReturns } from "./pos-returns";
import {
  currencies,
  currencyDenominations,
  customers,
  orderItems,
  orderPayments,
  orders,
  paymentMethods,
  stockLocations,
  storeSettings,
  taxRules,
} from "./schema";

export async function getPosMetadata() {
  await ensureDatabaseAndTablesExist();
  const [locations, methods, activeCurrencies, denoms, stores, activeTaxRules] = await Promise.all([
    db.select().from(stockLocations).where(eq(stockLocations.isActive, true)).orderBy(asc(stockLocations.displayOrder)),
    db.select().from(paymentMethods).where(eq(paymentMethods.isEnabled, true)).orderBy(asc(paymentMethods.displayOrder)),
    db.select().from(currencies).where(eq(currencies.isEnabled, true)),
    db.select().from(currencyDenominations).where(eq(currencyDenominations.isActive, true)),
    db.select().from(storeSettings).limit(1),
    db.select().from(taxRules).where(eq(taxRules.isActive, true)).orderBy(desc(taxRules.isDefault), asc(taxRules.name)),
  ]);
  const defaultTaxRule = activeTaxRules.find((t) => t.isDefault) || activeTaxRules[0] || null;
  return { locations, paymentMethods: methods, currencies: activeCurrencies, denominations: denoms, store: stores[0] || null, taxRules: activeTaxRules, defaultTaxRule };
}

export async function getOrdersList(status?: string) {
  await ensureDatabaseAndTablesExist();
  const rows = status && status !== "ALL"
    ? await db.select().from(orders).where(eq(orders.status, status)).orderBy(desc(orders.createdAt))
    : await db.select().from(orders).orderBy(desc(orders.createdAt));

  const [allItems, allPayments, allStores, allCustomers] = await Promise.all([
    db.select().from(orderItems),
    db.select().from(orderPayments),
    db.select().from(stockLocations),
    db.select().from(customers),
  ]);
  const storeMap = new Map(allStores.map((s) => [s.id, s.name]));
  const customerMap = new Map(allCustomers.map((c) => [c.id, c]));

  return rows.map((o) => ({
    ...o,
    storeName: o.storeLocationId ? storeMap.get(o.storeLocationId) || "Store" : "Store",
    customer: o.customerId ? customerMap.get(o.customerId) || null : null,
    items: allItems.filter((i) => i.orderId === o.id),
    payments: allPayments.filter((p) => p.orderId === o.id),
  }));
}

export async function getOrderDetails(id: string) {
  await ensureDatabaseAndTablesExist();
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) throw new Error("Invoice not found");

  const [items, payments, storeRow, customerRow, tradespersonRow, returns] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, id)),
    db.select().from(orderPayments).where(eq(orderPayments.orderId, id)),
    order.storeLocationId
      ? db.select().from(stockLocations).where(eq(stockLocations.id, order.storeLocationId)).limit(1)
      : Promise.resolve([]),
    order.customerId
      ? db.select().from(customers).where(eq(customers.id, order.customerId)).limit(1)
      : Promise.resolve([]),
    order.tradespersonId
      ? db.select().from(customers).where(eq(customers.id, order.tradespersonId)).limit(1)
      : Promise.resolve([]),
    getOrderReturns(id),
  ]);

  return {
    ...order,
    storeName: storeRow[0]?.name || "Store",
    customer: customerRow[0] || null,
    tradesperson: tradespersonRow[0] || null,
    items,
    payments,
    returns,
  };
}
