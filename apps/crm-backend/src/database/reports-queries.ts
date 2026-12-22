import { and, asc, desc, eq, gte, inArray, lte } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { customers, orderItems, orderPayments, orders, paymentMethods, stockLocations } from "./schema";
import { formatLocalIsoTimestamp, getLocalDateString } from "@/common/local-date";

export async function getDailySalesReport(params: {
  startDate: string;
  endDate: string;
  storeLocationId?: string;
}) {
  await ensureDatabaseAndTablesExist();
  const start = new Date(`${params.startDate}T00:00:00.000`);
  const end = new Date(`${params.endDate}T23:59:59.999`);
  const conditions = [gte(orders.createdAt, start), lte(orders.createdAt, end)];
  if (params.storeLocationId) conditions.push(eq(orders.storeLocationId, params.storeLocationId));

  const [orderRows, methodRows, locationRows] = await Promise.all([
    db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerId: orders.customerId,
        customerName: customers.name,
        cashierName: orders.cashierName,
        storeLocationId: orders.storeLocationId,
        subtotal: orders.subtotal,
        tax: orders.tax,
        discount: orders.discount,
        total: orders.total,
        status: orders.status,
        paymentStatus: orders.paymentStatus,
        paymentMethod: orders.paymentMethod,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .leftJoin(customers, eq(orders.customerId, customers.id))
      .where(and(...conditions))
      .orderBy(desc(orders.createdAt)),
    db.select().from(paymentMethods).orderBy(asc(paymentMethods.displayOrder)),
    db.select().from(stockLocations).where(eq(stockLocations.isActive, true)).orderBy(asc(stockLocations.displayOrder)),
  ]);

  const orderIds = orderRows.map((o) => o.id);
  const [paymentRows, itemRows] = orderIds.length
    ? await Promise.all([
        db.select().from(orderPayments).where(inArray(orderPayments.orderId, orderIds)),
        db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds)),
      ])
    : [[], []];

  const paymentsByOrder = new Map<string, typeof paymentRows>();
  for (const p of paymentRows) {
    if (!paymentsByOrder.has(p.orderId)) paymentsByOrder.set(p.orderId, []);
    paymentsByOrder.get(p.orderId)!.push(p);
  }

  const nonHold = orderRows.filter((o) => o.status !== "HOLD");
  const voided = nonHold.filter((o) => o.status === "VOID" || o.status === "VOIDED" || o.status === "CANCELLED");
  const activeOrders = nonHold.filter((o) => o.status !== "VOID" && o.status !== "VOIDED" && o.status !== "CANCELLED");
  const paidOrders = activeOrders.filter((o) => o.paymentStatus === "PAID");
  const unpaidOrders = activeOrders.filter((o) => o.paymentStatus !== "PAID");

  const grossSales = paidOrders.reduce((s, o) => s + (Number(o.subtotal) || 0), 0);
  const totalTax = paidOrders.reduce((s, o) => s + (Number(o.tax) || 0), 0);
  const totalDiscount = paidOrders.reduce((s, o) => s + (Number(o.discount) || 0), 0);
  const netCollectedRevenue = paidOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const unpaidTotal = unpaidOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const voidedTotal = voided.reduce((s, o) => s + (Number(o.total) || 0), 0);

  const activeOrderIdSet = new Set(activeOrders.map((o) => o.id));
  const activeItems = itemRows.filter((i) => activeOrderIdSet.has(i.orderId));
  const totalItemsSold = activeItems.reduce((s, i) => s + (Number(i.quantity) || 0), 0);

  // Payment method breakdown from DB payment_methods + order_payments
  const methodMeta = new Map(methodRows.map((m) => [m.code, m]));
  const paymentAgg = new Map<string, { code: string; displayName: string; icon: string; amount: number; count: number }>();
  for (const m of methodRows) {
    if (m.isEnabled) {
      paymentAgg.set(m.code, { code: m.code, displayName: m.displayName, icon: m.icon || "payments", amount: 0, count: 0 });
    }
  }
  for (const o of paidOrders) {
    const oPayments = paymentsByOrder.get(o.id) || [];
    if (oPayments.length > 0) {
      for (const p of oPayments) {
        const code = p.paymentMethodCode || "CASH";
        const meta = methodMeta.get(code);
        const cur = paymentAgg.get(code) || { code, displayName: meta?.displayName || code, icon: meta?.icon || "payments", amount: 0, count: 0 };
        cur.amount += Number(p.amount) || 0;
        cur.count += 1;
        paymentAgg.set(code, cur);
      }
    } else {
      const code = o.paymentMethod || "CASH";
      const meta = methodMeta.get(code);
      const cur = paymentAgg.get(code) || { code, displayName: meta?.displayName || code, icon: meta?.icon || "payments", amount: 0, count: 0 };
      cur.amount += Number(o.total) || 0;
      cur.count += 1;
      paymentAgg.set(code, cur);
    }
  }

  // Cashier breakdown
  const cashierAgg = new Map<string, { cashierName: string; ordersCount: number; totalAmount: number }>();
  for (const o of paidOrders) {
    const name = o.cashierName || "System Cashier";
    const cur = cashierAgg.get(name) || { cashierName: name, ordersCount: 0, totalAmount: 0 };
    cur.ordersCount += 1;
    cur.totalAmount += Number(o.total) || 0;
    cashierAgg.set(name, cur);
  }

  // Top products
  const prodAgg = new Map<string, { productName: string; unitSymbol: string; quantity: number; revenue: number }>();
  for (const item of activeItems) {
    const cur = prodAgg.get(item.productName) || { productName: item.productName, unitSymbol: item.unitSymbol, quantity: 0, revenue: 0 };
    cur.quantity += Number(item.quantity) || 0;
    cur.revenue += Number(item.lineTotal) || 0;
    prodAgg.set(item.productName, cur);
  }

  // Trend buckets (hourly if single day, daily otherwise)
  const isSingleDay = params.startDate === params.endDate;
  const trendMap = new Map<string, { label: string; revenue: number; orders: number }>();
  for (const o of paidOrders) {
    const d = new Date(o.createdAt);
    const label = isSingleDay
      ? `${String(d.getHours()).padStart(2, "0")}:00`
      : getLocalDateString(d);
    const cur = trendMap.get(label) || { label, revenue: 0, orders: 0 };
    cur.revenue += Number(o.total) || 0;
    cur.orders += 1;
    trendMap.set(label, cur);
  }

  return {
    startDate: params.startDate,
    endDate: params.endDate,
    locations: locationRows,
    summary: {
      grossSales: grossSales.toFixed(2),
      totalTax: totalTax.toFixed(2),
      totalDiscount: totalDiscount.toFixed(2),
      netCollectedRevenue: netCollectedRevenue.toFixed(2),
      paidOrdersCount: paidOrders.length,
      unpaidOrdersCount: unpaidOrders.length,
      unpaidTotal: unpaidTotal.toFixed(2),
      voidedOrdersCount: voided.length,
      voidedTotal: voidedTotal.toFixed(2),
      totalItemsSold: Number(totalItemsSold.toFixed(3)),
      averageOrderValue: paidOrders.length > 0 ? (netCollectedRevenue / paidOrders.length).toFixed(2) : "0.00",
    },
    paymentBreakdown: Array.from(paymentAgg.values()).map((p) => ({ ...p, amount: Number(p.amount.toFixed(2)) })),
    cashierBreakdown: Array.from(cashierAgg.values()).map((c) => ({ ...c, totalAmount: Number(c.totalAmount.toFixed(2)) })),
    topProducts: Array.from(prodAgg.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 10).map((p) => ({ ...p, revenue: Number(p.revenue.toFixed(2)) })),
    trend: Array.from(trendMap.values()).sort((a, b) => a.label.localeCompare(b.label)).map((t) => ({ ...t, revenue: Number(t.revenue.toFixed(2)) })),
    orders: nonHold.map((o) => ({
      ...o,
      createdAt: formatLocalIsoTimestamp(o.createdAt),
      payments: (paymentsByOrder.get(o.id) || []).map((p) => ({
        id: p.id,
        paymentMethodCode: p.paymentMethodCode,
        amount: p.amount,
        reference: p.reference,
      })),
    })),
  };
}
