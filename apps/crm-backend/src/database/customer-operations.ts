import { and, eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { customers, customerActivities, customerLedger, storeSettings } from "./schema";
import { logCustomerActivity } from "./activity-queries";
export { getCustomersDirectory, getCustomerDetails } from "./customer-queries";

export interface SaveCustomerProfileInput {
  id?: string;
  name: string;
  imageUrl?: string;
  phone?: string;
  secondaryPhones?: string[];
  whatsappNumber?: string;
  cnic?: string;
  taxNumber?: string;
  customerType?: string;
  tradeSpecialty?: string;
  paymentTerms?: string;
  email?: string;
  secondaryEmails?: string[];
  address?: string;
  shippingAddress?: string;
  tier?: string;
  allowCredit?: boolean;
  creditLimit?: string;
  openingBalance?: string;
  notes?: string;
  source?: string;
  performedBy?: { id?: string; name?: string; role?: string; email?: string };
}

export async function saveCustomerProfile(input: SaveCustomerProfileInput) {
  await ensureDatabaseAndTablesExist();
  const name = input.name.trim();
  const imageUrl = input.imageUrl?.trim() || null;
  const phone = input.phone?.trim() || null;
  const secondaryPhones = (input.secondaryPhones || []).map((p) => p.trim()).filter(Boolean);
  const whatsappNumber = input.whatsappNumber?.trim() || null;
  const cnic = input.cnic?.trim() || null;
  const taxNumber = input.taxNumber?.trim() || null;
  const customerType = input.customerType?.trim() || "INDIVIDUAL";
  const tradeSpecialty = input.tradeSpecialty?.trim() || null;
  const paymentTerms = input.paymentTerms?.trim() || "DUE_ON_RECEIPT";
  const email = input.email?.trim() || null;
  const secondaryEmails = (input.secondaryEmails || []).map((e) => e.trim()).filter(Boolean);
  const address = input.address?.trim() || null;
  const shippingAddress = input.shippingAddress?.trim() || null;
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
        name, imageUrl, phone, secondaryPhones, whatsappNumber, cnic, taxNumber, customerType, tradeSpecialty, paymentTerms, email, secondaryEmails,
        address, shippingAddress, tier, allowCredit, creditLimit, notes,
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

  const openingBal = Math.max(0, Number(input.openingBalance) || 0);
  const [created] = await db
    .insert(customers)
    .values({
      name, imageUrl, phone, secondaryPhones, whatsappNumber, cnic, taxNumber, customerType, tradeSpecialty, paymentTerms, email, secondaryEmails,
      address, shippingAddress, tier, allowCredit: allowCredit || openingBal > 0, creditLimit,
      currentBalance: openingBal.toFixed(2), notes,
      createdById: actor.id, createdByName: actor.name, createdByRole: actor.role, createdVia: source,
      updatedById: actor.id, updatedByName: actor.name, updatedByRole: actor.role,
    })
    .returning();
  if (openingBal > 0) {
    await db.insert(customerLedger).values({
      customerId: created.id,
      transactionType: "DEBIT",
      amount: openingBal.toFixed(2),
      runningBalance: openingBal.toFixed(2),
      paymentMethod: "OPENING_BALANCE",
      notes: "Opening pending balance on profile creation",
    });
    await db.insert(customerActivities).values({
      customerId: created.id,
      actionType: "OPENING_BALANCE",
      fieldName: "currentBalance",
      oldValue: "0.00",
      newValue: openingBal.toFixed(2),
      notes: "Opening pending balance added on profile creation",
      performedById: actor.id,
      performedByName: actor.name,
      performedByRole: actor.role,
      source,
    });
  }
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
