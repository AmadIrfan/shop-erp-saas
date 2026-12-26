import { and, desc, eq, ilike, inArray, or } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { customers, orderItems, orderPayments, orders, stockLocations } from "./schema";
import { getCustomerActivitiesList, getCustomerMessageLogs } from "./activity-queries";
import { getCustomerLedgerEntries } from "./customer-ledger-operations";
import { getTradespersonConnections } from "./customer-tradespeople";
import { formatLocalIsoTimestamp } from "@/common/local-date";

export async function getCustomersDirectory(search?: string, tier?: string) {
  await ensureDatabaseAndTablesExist();
  const q = search?.trim();
  const conditions = [eq(customers.isActive, true)];
  if (tier && tier !== "ALL") conditions.push(eq(customers.tier, tier));
  if (q) {
    const pattern = `%${q}%`;
    const searchCond = or(
      ilike(customers.name, pattern),
      ilike(customers.phone, pattern),
      ilike(customers.cnic, pattern),
      ilike(customers.email, pattern)
    );
    if (searchCond) conditions.push(searchCond);
  }

  const [customerRows, orderRows] = await Promise.all([
    db.select().from(customers).where(and(...conditions)).orderBy(desc(customers.updatedAt)),
    db.select({
      customerId: orders.customerId,
      total: orders.total,
      status: orders.status,
      createdAt: orders.createdAt,
    }).from(orders),
  ]);

  const statsMap = new Map<string, { invoiceCount: number; totalSpent: number; lastPurchaseAt: string | null }>();
  for (const ord of orderRows) {
    if (!ord.customerId || ord.status === "HOLD" || ord.status === "VOID") continue;
    const prev = statsMap.get(ord.customerId) || { invoiceCount: 0, totalSpent: 0, lastPurchaseAt: null };
    const ts = ord.createdAt ? formatLocalIsoTimestamp(ord.createdAt) : null;
    const nextLast = !prev.lastPurchaseAt || (ts && ts > prev.lastPurchaseAt) ? ts : prev.lastPurchaseAt;
    statsMap.set(ord.customerId, {
      invoiceCount: prev.invoiceCount + 1,
      totalSpent: prev.totalSpent + (Number(ord.total) || 0),
      lastPurchaseAt: nextLast,
    });
  }

  return customerRows.map((c) => {
    const stats = statsMap.get(c.id) || { invoiceCount: 0, totalSpent: 0, lastPurchaseAt: null };
    return {
      ...c,
      invoiceCount: stats.invoiceCount,
      totalSpent: stats.totalSpent.toFixed(2),
      lastPurchaseAt: stats.lastPurchaseAt,
    };
  });
}

export async function getCustomerDetails(id: string) {
  await ensureDatabaseAndTablesExist();
  const [customer] = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
  if (!customer) throw new Error("Customer not found");

  const customerOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.customerId, id))
    .orderBy(desc(orders.createdAt));

  const orderIds = customerOrders.map((o) => o.id);
  const [items, payments, stores, activities, msgLogs, ledgerEntries, tradespersonInfo] = await Promise.all([
    orderIds.length ? db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds)) : Promise.resolve([]),
    orderIds.length ? db.select().from(orderPayments).where(inArray(orderPayments.orderId, orderIds)) : Promise.resolve([]),
    orderIds.length ? db.select().from(stockLocations) : Promise.resolve([]),
    getCustomerActivitiesList(id),
    getCustomerMessageLogs(id),
    getCustomerLedgerEntries(id),
    getTradespersonConnections(id),
  ]);

  const storeMap = new Map(stores.map((s) => [s.id, s.name]));
  const invoices = customerOrders.map((o) => ({
    ...o,
    storeName: o.storeLocationId ? storeMap.get(o.storeLocationId) || "Store" : "Store",
    customer,
    items: items.filter((i) => i.orderId === o.id),
    payments: payments.filter((p) => p.orderId === o.id),
  }));

  return { customer, invoices, activities, messageLogs: msgLogs, ledgerEntries, ...tradespersonInfo };
}
