import { desc, eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { formatLocalIsoTimestamp } from "@/common/local-date";
import {
  auditLogs,
  categories,
  categoryActivities,
  customerActivities,
  customers,
  messageLogs,
  productActivities,
  products,
} from "./schema";

export interface GlobalActivityItem {
  id: string;
  module: "CUSTOMER" | "PRODUCT" | "CATEGORY" | "SYSTEM";
  entityName: string;
  actionType: string;
  fieldName?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  notes?: string | null;
  performedByName: string;
  createdAt: string;
}

export async function logCustomerActivity(input: {
  customerId: string;
  actionType: string;
  fieldName?: string;
  oldValue?: string | null;
  newValue?: string | null;
  notes?: string;
  performedById?: string;
  performedByName?: string;
  performedByRole?: string;
  performedByEmail?: string;
  source?: string;
}) {
  await db.insert(customerActivities).values({
    customerId: input.customerId,
    actionType: input.actionType,
    fieldName: input.fieldName || null,
    oldValue: input.oldValue ?? null,
    newValue: input.newValue ?? null,
    notes: input.notes || null,
    performedById: input.performedById || null,
    performedByName: input.performedByName || "Admin",
    performedByRole: input.performedByRole || "ADMIN",
    performedByEmail: input.performedByEmail || null,
    source: input.source || "MANUAL",
  });
}

export async function getGlobalActivityFeed(moduleFilter?: string): Promise<GlobalActivityItem[]> {
  await ensureDatabaseAndTablesExist();

  const [custActs, prodActs, catActs, sysLogs, allCust, allProd, allCat] = await Promise.all([
    db.select().from(customerActivities).orderBy(desc(customerActivities.createdAt)).limit(60),
    db.select().from(productActivities).orderBy(desc(productActivities.createdAt)).limit(60),
    db.select().from(categoryActivities).orderBy(desc(categoryActivities.createdAt)).limit(60),
    db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(60),
    db.select({ id: customers.id, name: customers.name }).from(customers),
    db.select({ id: products.id, name: products.name }).from(products),
    db.select({ id: categories.id, name: categories.name }).from(categories),
  ]);

  const custMap = new Map(allCust.map((c) => [c.id, c.name]));
  const prodMap = new Map(allProd.map((p) => [p.id, p.name]));
  const catMap = new Map(allCat.map((c) => [c.id, c.name]));

  const feed: GlobalActivityItem[] = [
    ...custActs.map((a) => ({
      id: `cust-${a.id}`,
      module: "CUSTOMER" as const,
      entityName: custMap.get(a.customerId) || "Customer",
      actionType: a.actionType,
      fieldName: a.fieldName,
      oldValue: a.oldValue,
      newValue: a.newValue,
      notes: a.notes,
      performedByName: a.performedByName,
      createdAt: formatLocalIsoTimestamp(a.createdAt),
    })),
    ...prodActs.map((a) => ({
      id: `prod-${a.id}`,
      module: "PRODUCT" as const,
      entityName: prodMap.get(a.productId) || "Product",
      actionType: a.actionType,
      fieldName: a.fieldName,
      oldValue: a.oldValue,
      newValue: a.newValue,
      notes: a.notes || a.reason,
      performedByName: a.performedByName,
      createdAt: formatLocalIsoTimestamp(a.createdAt),
    })),
    ...catActs.map((a) => ({
      id: `cat-${a.id}`,
      module: "CATEGORY" as const,
      entityName: catMap.get(a.categoryId) || "Category",
      actionType: a.actionType,
      fieldName: a.fieldName,
      oldValue: a.oldValue,
      newValue: a.newValue,
      notes: a.description,
      performedByName: a.performedByName,
      createdAt: formatLocalIsoTimestamp(a.createdAt),
    })),
    ...sysLogs.map((a) => ({
      id: `sys-${a.id}`,
      module: "SYSTEM" as const,
      entityName: a.category,
      actionType: a.action,
      fieldName: null,
      oldValue: null,
      newValue: null,
      notes: a.details,
      performedByName: a.performedBy || "System",
      createdAt: formatLocalIsoTimestamp(a.createdAt),
    })),
  ];

  const filtered = moduleFilter && moduleFilter !== "ALL" ? feed.filter((f) => f.module === moduleFilter) : feed;
  return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 120);
}

export async function getCustomerActivitiesList(customerId: string) {
  return await db
    .select()
    .from(customerActivities)
    .where(eq(customerActivities.customerId, customerId))
    .orderBy(desc(customerActivities.createdAt));
}

export async function logMessageDispatch(input: {
  customerId?: string;
  orderId?: string;
  channel: "WHATSAPP" | "SMS" | "EMAIL";
  recipient: string;
  subject?: string;
  messageBody: string;
  status: "SENT" | "FAILED";
  externalId?: string;
  errorMessage?: string;
  sentById?: string;
  sentByName?: string;
  sentByRole?: string;
}) {
  try {
    await db.insert(messageLogs).values({
      customerId: input.customerId || null,
      orderId: input.orderId || null,
      channel: input.channel,
      recipient: input.recipient,
      subject: input.subject || null,
      messageBody: input.messageBody,
      status: input.status,
      externalId: input.externalId || null,
      errorMessage: input.errorMessage || null,
      sentById: input.sentById || null,
      sentByName: input.sentByName || "Admin",
      sentByRole: input.sentByRole || "ADMIN",
    });
  } catch {
    // Non-blocking audit log
  }
}

export async function getCustomerMessageLogs(customerId: string) {
  return await db
    .select()
    .from(messageLogs)
    .where(eq(messageLogs.customerId, customerId))
    .orderBy(desc(messageLogs.createdAt));
}
