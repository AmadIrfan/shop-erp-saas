import { and, desc, eq, ilike, inArray, or } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { customers, orderItems, orderPayments, orders, stockLocations, storeSettings } from "./schema";
import { getCustomerActivitiesList, getCustomerMessageLogs, logCustomerActivity } from "./activity-queries";
import { getCustomerLedgerEntries } from "./customer-ledger-operations";

export interface SaveCustomerProfileInput {
  id?: string;
  name: string;
  imageUrl?: string;
  phone?: string;
  secondaryPhones?: string[];
  whatsappNumber?: string;
  cnic?: string;
  email?: string;
  secondaryEmails?: string[];
  address?: string;
  tier?: string;
  allowCredit?: boolean;
  creditLimit?: string;
  notes?: string;
  source?: string;
  performedBy?: { id?: string; name?: string; role?: string; email?: string };
}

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
    }).from(orders),
  ]);

  const statsMap = new Map<string, { invoiceCount: number; totalSpent: number }>();
  for (const ord of orderRows) {
    if (!ord.customerId || ord.status === "HOLD" || ord.status === "VOID") continue;
    const prev = statsMap.get(ord.customerId) || { invoiceCount: 0, totalSpent: 0 };
    statsMap.set(ord.customerId, {
      invoiceCount: prev.invoiceCount + 1,
      totalSpent: prev.totalSpent + (Number(ord.total) || 0),
    });
  }

  return customerRows.map((c) => {
    const stats = statsMap.get(c.id) || { invoiceCount: 0, totalSpent: 0 };
    return { ...c, invoiceCount: stats.invoiceCount, totalSpent: stats.totalSpent.toFixed(2) };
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
  const [items, payments, stores, activities, msgLogs, ledgerEntries] = await Promise.all([
    orderIds.length ? db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds)) : Promise.resolve([]),
    orderIds.length ? db.select().from(orderPayments).where(inArray(orderPayments.orderId, orderIds)) : Promise.resolve([]),
    orderIds.length ? db.select().from(stockLocations) : Promise.resolve([]),
    getCustomerActivitiesList(id),
    getCustomerMessageLogs(id),
    getCustomerLedgerEntries(id),
  ]);

  const storeMap = new Map(stores.map((s) => [s.id, s.name]));
  const invoices = customerOrders.map((o) => ({
    ...o,
    storeName: o.storeLocationId ? storeMap.get(o.storeLocationId) || "Store" : "Store",
    customer,
    items: items.filter((i) => i.orderId === o.id),
    payments: payments.filter((p) => p.orderId === o.id),
  }));

  return { customer, invoices, activities, messageLogs: msgLogs, ledgerEntries };
}

export async function saveCustomerProfile(input: SaveCustomerProfileInput) {
  await ensureDatabaseAndTablesExist();
  const name = input.name.trim();
  const imageUrl = input.imageUrl?.trim() || null;
  const phone = input.phone?.trim() || null;
  const secondaryPhones = (input.secondaryPhones || []).map((p) => p.trim()).filter(Boolean);
  const whatsappNumber = input.whatsappNumber?.trim() || null;
  const cnic = input.cnic?.trim() || null;
  const email = input.email?.trim() || null;
  const secondaryEmails = (input.secondaryEmails || []).map((e) => e.trim()).filter(Boolean);
  const address = input.address?.trim() || null;
  const tier = input.tier?.trim() || "Regular";
  const allowCredit = Boolean(input.allowCredit);
  const creditLimit = input.creditLimit ? String(Number(input.creditLimit) || 0) : "0.00";
  const notes = input.notes?.trim() || null;
  const actor = {
    id: input.performedBy?.id || null,
    name: input.performedBy?.name || "Admin",
    role: input.performedBy?.role || "ADMIN",
    email: input.performedBy?.email || undefined,
  };
  const source = input.source || "MANUAL";

  if (!name) throw new Error("Customer name is required.");

  const [settings] = await db.select().from(storeSettings).where(eq(storeSettings.isActive, true)).limit(1);
  const rule = settings?.customerUniquenessRule || "PHONE_OR_CNIC";
  if (rule === "CNIC_REQUIRED" && !cnic) throw new Error("National ID (CNIC) is required by store settings.");
  if (rule === "PHONE_REQUIRED" && !phone) throw new Error("Phone number is required by store settings.");

  if (cnic) {
    const [dupCnic] = await db.select().from(customers).where(and(eq(customers.cnic, cnic), eq(customers.isActive, true))).limit(1);
    if (dupCnic && dupCnic.id !== input.id) throw new Error(`A customer with CNIC "${cnic}" already exists.`);
  }
  if (phone) {
    const [dupPhone] = await db.select().from(customers).where(and(eq(customers.phone, phone), eq(customers.isActive, true))).limit(1);
    if (dupPhone && dupPhone.id !== input.id) throw new Error(`A customer with phone "${phone}" already exists.`);
  }

  if (input.id) {
    const [existing] = await db.select().from(customers).where(eq(customers.id, input.id)).limit(1);
    const [updated] = await db
      .update(customers)
      .set({
        name, imageUrl, phone, secondaryPhones, whatsappNumber, cnic, email, secondaryEmails,
        address, tier, allowCredit, creditLimit, notes,
        updatedById: actor.id, updatedByName: actor.name, updatedByRole: actor.role,
        updatedAt: new Date(),
      })
      .where(eq(customers.id, input.id))
      .returning();
    if (existing) {
      const checks: Array<[string, string | null, string | null]> = [
        ["name", existing.name, name], ["phone", existing.phone, phone],
        ["whatsappNumber", existing.whatsappNumber, whatsappNumber], ["cnic", existing.cnic, cnic],
        ["email", existing.email, email], ["address", existing.address, address], ["tier", existing.tier, tier],
      ];
      for (const [field, oldV, newV] of checks) {
        if ((oldV || "") !== (newV || "")) {
          await logCustomerActivity({
            customerId: updated.id, actionType: "UPDATED", fieldName: field, oldValue: oldV, newValue: newV,
            performedById: actor.id || undefined, performedByName: actor.name, performedByRole: actor.role, performedByEmail: actor.email, source,
          });
        }
      }
    }
    return updated;
  }

  const [created] = await db
    .insert(customers)
    .values({
      name, imageUrl, phone, secondaryPhones, whatsappNumber, cnic, email, secondaryEmails,
      address, tier, allowCredit, creditLimit, notes,
      createdById: actor.id, createdByName: actor.name, createdByRole: actor.role, createdVia: source,
      updatedById: actor.id, updatedByName: actor.name, updatedByRole: actor.role,
    })
    .returning();
  await logCustomerActivity({
    customerId: created.id, actionType: "CREATED", newValue: created.name, notes: "Customer profile created",
    performedById: actor.id || undefined, performedByName: actor.name, performedByRole: actor.role, performedByEmail: actor.email, source,
  });
  return created;
}

export async function softDeleteCustomer(id: string) {
  await ensureDatabaseAndTablesExist();
  const [updated] = await db
    .update(customers)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(customers.id, id))
    .returning();
  if (!updated) throw new Error("Customer not found");
  await logCustomerActivity({ customerId: id, actionType: "DISABLED", oldValue: "Active", newValue: "Disabled" });
  return updated;
}
