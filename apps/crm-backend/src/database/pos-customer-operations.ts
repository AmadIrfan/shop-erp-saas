import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { customers, orders, storeSettings } from "./schema";

export interface UpsertPosCustomerInput {
  id?: string;
  name: string;
  phone?: string;
  cnic?: string;
  email?: string;
}

export async function generate10DigitInvoiceNumber(format?: string | null): Promise<string> {
  const mode = format || "SERIAL";
  if (mode === "DATE_BASED") {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const prefix = `${yy}${mm}${dd}`;
    const existing = await db
      .select({ orderNumber: orders.orderNumber })
      .from(orders)
      .where(sql`${orders.orderNumber} LIKE ${prefix + "%"} AND LENGTH(${orders.orderNumber}) = 10`)
      .orderBy(desc(orders.orderNumber))
      .limit(1);

    const lastSeq = existing[0]?.orderNumber ? parseInt(existing[0].orderNumber.slice(6), 10) : 0;
    const nextSeq = Number.isFinite(lastSeq) ? lastSeq + 1 : 1;
    return `${prefix}${String(nextSeq).padStart(4, "0")}`;
  }

  const existing = await db
    .select({ orderNumber: orders.orderNumber })
    .from(orders)
    .where(sql`${orders.orderNumber} ~ '^[0-9]{10}$'`)
    .orderBy(desc(orders.orderNumber))
    .limit(1);

  const lastNum = existing[0]?.orderNumber ? parseInt(existing[0].orderNumber, 10) : 1000000000;
  const nextNum = Number.isFinite(lastNum) && lastNum >= 1000000000 ? lastNum + 1 : 1000000001;
  return String(nextNum).padStart(10, "0");
}

export async function searchPosCustomers(query?: string) {
  await ensureDatabaseAndTablesExist();
  const q = query?.trim();
  if (!q) {
    return await db
      .select()
      .from(customers)
      .where(eq(customers.isActive, true))
      .orderBy(desc(customers.updatedAt))
      .limit(20);
  }
  const pattern = `%${q}%`;
  return await db
    .select()
    .from(customers)
    .where(
      and(
        eq(customers.isActive, true),
        or(
          ilike(customers.name, pattern),
          ilike(customers.phone, pattern),
          ilike(customers.cnic, pattern),
          ilike(customers.email, pattern)
        )
      )
    )
    .orderBy(desc(customers.updatedAt))
    .limit(20);
}

export async function upsertPosCustomer(input: UpsertPosCustomerInput) {
  await ensureDatabaseAndTablesExist();
  const name = input.name.trim();
  const phone = input.phone?.trim() || null;
  const cnic = input.cnic?.trim() || null;
  const email = input.email?.trim() || null;

  if (!name) throw new Error("Customer name is required.");

  const [settings] = await db.select().from(storeSettings).where(eq(storeSettings.isActive, true)).limit(1);
  const rule = settings?.customerUniquenessRule || "PHONE_OR_CNIC";
  if (rule === "CNIC_REQUIRED" && !cnic) {
    throw new Error("Customer National ID (CNIC) is required by store settings.");
  }
  if (rule === "PHONE_REQUIRED" && !phone) {
    throw new Error("Customer phone number is required by store settings.");
  }

  let targetId = input.id;
  if (!targetId && cnic) {
    const [byCnic] = await db.select().from(customers).where(and(eq(customers.cnic, cnic), eq(customers.isActive, true))).limit(1);
    if (byCnic) targetId = byCnic.id;
  }
  if (!targetId && phone) {
    const [byPhone] = await db.select().from(customers).where(and(eq(customers.phone, phone), eq(customers.isActive, true))).limit(1);
    if (byPhone) targetId = byPhone.id;
  }

  if (targetId) {
    const [updated] = await db
      .update(customers)
      .set({ name, phone, cnic, email, updatedAt: new Date() })
      .where(eq(customers.id, targetId))
      .returning();
    return updated;
  }

  const [created] = await db
    .insert(customers)
    .values({ name, phone, cnic, email })
    .returning();
  return created;
}
