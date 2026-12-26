import { and, asc, eq, isNotNull } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { customers, customerTradespeople, orders } from "./schema";

export async function linkCustomerTradesperson(input: {
  customerId: string;
  tradespersonId: string;
  roleLabel?: string;
  notes?: string;
}) {
  await ensureDatabaseAndTablesExist();
  if (input.customerId === input.tradespersonId) {
    throw new Error("A customer cannot be linked to themselves.");
  }
  const [link] = await db
    .insert(customerTradespeople)
    .values({
      customerId: input.customerId,
      tradespersonId: input.tradespersonId,
      roleLabel: input.roleLabel?.trim() || null,
      notes: input.notes?.trim() || null,
      isActive: true,
    })
    .onConflictDoUpdate({
      target: [customerTradespeople.customerId, customerTradespeople.tradespersonId],
      set: {
        roleLabel: input.roleLabel?.trim() || null,
        notes: input.notes?.trim() || null,
        isActive: true,
      },
    })
    .returning();
  return link;
}

export async function unlinkCustomerTradesperson(customerId: string, tradespersonId: string) {
  await ensureDatabaseAndTablesExist();
  await db
    .delete(customerTradespeople)
    .where(
      and(
        eq(customerTradespeople.customerId, customerId),
        eq(customerTradespeople.tradespersonId, tradespersonId)
      )
    );
  return { success: true };
}

export async function listTradespeopleDirectory() {
  await ensureDatabaseAndTablesExist();
  return await db
    .select({
      id: customers.id,
      name: customers.name,
      phone: customers.phone,
      tradeSpecialty: customers.tradeSpecialty,
    })
    .from(customers)
    .where(and(eq(customers.isActive, true), isNotNull(customers.tradeSpecialty)))
    .orderBy(asc(customers.name));
}

export async function getTradespersonConnections(personId: string) {
  await ensureDatabaseAndTablesExist();
  const [asCustomerLinks, asTradespersonLinks, allTradespeople, referredOrders] = await Promise.all([
    db.select().from(customerTradespeople).where(and(eq(customerTradespeople.customerId, personId), eq(customerTradespeople.isActive, true))),
    db.select().from(customerTradespeople).where(and(eq(customerTradespeople.tradespersonId, personId), eq(customerTradespeople.isActive, true))),
    listTradespeopleDirectory(),
    db.select({ customerId: orders.customerId, total: orders.total, status: orders.status }).from(orders).where(eq(orders.tradespersonId, personId)),
  ]);

  const allActiveCustomers = await db
    .select({ id: customers.id, name: customers.name, phone: customers.phone, tradeSpecialty: customers.tradeSpecialty })
    .from(customers)
    .where(eq(customers.isActive, true));
  const custMap = new Map(allActiveCustomers.map((c) => [c.id, c]));

  const linkedTradespeople = asCustomerLinks
    .map((l) => {
      const tp = custMap.get(l.tradespersonId);
      if (!tp) return null;
      return {
        linkId: l.id,
        id: tp.id,
        name: tp.name,
        phone: tp.phone,
        tradeSpecialty: l.roleLabel || tp.tradeSpecialty || "CONTRACTOR",
        notes: l.notes,
      };
    })
    .filter(Boolean);

  const validReferred = referredOrders.filter((o) => o.status !== "VOID" && o.status !== "HOLD");
  const linkedClients = asTradespersonLinks
    .map((l) => {
      const cl = custMap.get(l.customerId);
      if (!cl) return null;
      const clientOrders = validReferred.filter((o) => o.customerId === cl.id);
      const totalVolume = clientOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
      return {
        linkId: l.id,
        id: cl.id,
        name: cl.name,
        phone: cl.phone,
        roleLabel: l.roleLabel,
        ordersCount: clientOrders.length,
        totalVolume: totalVolume.toFixed(2),
      };
    })
    .filter(Boolean);

  return {
    linkedTradespeople,
    linkedClients,
    availableTradespeople: allTradespeople,
    referredOrdersCount: validReferred.length,
    referredTotalVolume: validReferred.reduce((s, o) => s + (Number(o.total) || 0), 0).toFixed(2),
  };
}

export async function assignOrderTradesperson(orderId: string, tradespersonId: string | null) {
  await ensureDatabaseAndTablesExist();
  const [updated] = await db
    .update(orders)
    .set({ tradespersonId: tradespersonId || null, updatedAt: new Date() })
    .where(eq(orders.id, orderId))
    .returning();
  return updated || null;
}
