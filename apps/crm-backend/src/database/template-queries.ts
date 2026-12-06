import { asc, desc, eq } from "drizzle-orm";
import type { Client } from "pg";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { auditLogs, messageTemplates } from "./schema";

export const STARTER_MESSAGE_TEMPLATES = [
  {
    code: "INVOICE_RECEIPT",
    name: "Invoice Receipt (Default)",
    category: "INVOICE",
    channel: "ALL",
    subject: "Invoice #{{invoice_number}} from {{store_name}}",
    body: "Hello {{customer_name}}, thank you for shopping at {{store_name}}! Your Invoice #{{invoice_number}} total is {{total_amount}} ({{payment_status}}).",
    isDefault: true,
  },
  {
    code: "PENDING_BALANCE_REMINDER",
    name: "Pending Balance Reminder",
    category: "REMINDER",
    channel: "ALL",
    subject: "Payment Reminder — {{store_name}}",
    body: "Hello {{customer_name}}, this is a friendly reminder from {{store_name}}. Your current pending balance is {{pending_balance}}. Please contact {{store_phone}} for details.",
    isDefault: true,
  },
  {
    code: "ORDER_READY",
    name: "Order Ready for Pickup / Delivery",
    category: "FULFILLMENT",
    channel: "ALL",
    subject: "Order #{{invoice_number}} is Ready — {{store_name}}",
    body: "Hello {{customer_name}}, your order #{{invoice_number}} from {{store_name}} is packed and ready for pickup/delivery!",
    isDefault: true,
  },
  {
    code: "THANK_YOU",
    name: "Thank You Note",
    category: "CUSTOM",
    channel: "ALL",
    subject: "Thank you from {{store_name}}",
    body: "Hello {{customer_name}}, thank you for visiting {{store_name}}! Let us know if we can help with anything else.",
    isDefault: true,
  },
];

export async function ensureMessageTemplatesTableAndSeeds(client: Client): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS "message_templates" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "code" text NOT NULL UNIQUE,
      "name" text NOT NULL,
      "category" text NOT NULL DEFAULT 'CUSTOM',
      "channel" text NOT NULL DEFAULT 'ALL',
      "subject" text,
      "body" text NOT NULL,
      "is_default" boolean NOT NULL DEFAULT false,
      "is_active" boolean NOT NULL DEFAULT true,
      "created_by_id" uuid,
      "created_by_name" text,
      "created_by_role" text,
      "created_via" text NOT NULL DEFAULT 'SEED',
      "updated_by_id" uuid,
      "updated_by_name" text,
      "updated_by_role" text,
      "created_at" timestamp NOT NULL DEFAULT now(),
      "updated_at" timestamp NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS "idx_message_templates_cat_chan" ON "message_templates"("category", "channel");
  `);

  for (const t of STARTER_MESSAGE_TEMPLATES) {
    await client.query(
      `INSERT INTO "message_templates" ("code", "name", "category", "channel", "subject", "body", "is_default", "is_active", "created_via", "created_by_name", "created_by_role")
       VALUES ($1, $2, $3, $4, $5, $6, $7, true, 'SEED', 'System', 'ADMIN')
       ON CONFLICT ("code") DO NOTHING`,
      [t.code, t.name, t.category, t.channel, t.subject, t.body, t.isDefault]
    );
  }
}

export async function getMessageTemplates(channel?: string) {
  await ensureDatabaseAndTablesExist();
  const rows = await db
    .select()
    .from(messageTemplates)
    .where(eq(messageTemplates.isActive, true))
    .orderBy(desc(messageTemplates.isDefault), asc(messageTemplates.category), asc(messageTemplates.name));

  if (!channel || channel === "ALL") return rows;
  return rows.filter((r) => r.channel === "ALL" || r.channel === channel);
}

export async function saveMessageTemplate(input: {
  id?: string;
  code?: string;
  name: string;
  category: string;
  channel: string;
  subject?: string;
  body: string;
  isDefault?: boolean;
  performedBy?: { id?: string; name?: string; role?: string };
}) {
  await ensureDatabaseAndTablesExist();
  const cleanName = input.name.trim();
  const cleanBody = input.body.trim();
  if (!cleanName || !cleanBody) throw new Error("Template name and message body are required.");

  const cleanCode = (input.code?.trim() || cleanName)
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  const category = input.category || "CUSTOM";
  const channel = input.channel || "ALL";
  const actorName = input.performedBy?.name || "Admin";
  const actorRole = input.performedBy?.role || "ADMIN";

  if (input.isDefault) {
    await db
      .update(messageTemplates)
      .set({ isDefault: false, updatedAt: new Date() })
      .where(eq(messageTemplates.category, category));
  }

  if (input.id) {
    const [updated] = await db
      .update(messageTemplates)
      .set({ name: cleanName, category, channel, subject: input.subject?.trim() || null, body: cleanBody, isDefault: Boolean(input.isDefault), updatedById: input.performedBy?.id || null, updatedByName: actorName, updatedByRole: actorRole, updatedAt: new Date() })
      .where(eq(messageTemplates.id, input.id))
      .returning();
    await db.insert(auditLogs).values({ action: "MESSAGE_TEMPLATE_UPDATED", category: "MESSAGING", performedBy: actorName, performedById: input.performedBy?.id || null, performedByName: actorName, performedByRole: actorRole, source: "MANUAL", details: `Updated message template "${cleanName}" (${category}/${channel})` });
    return updated;
  }

  const [created] = await db
    .insert(messageTemplates)
    .values({ code: `${cleanCode}_${Date.now().toString(36).toUpperCase()}`, name: cleanName, category, channel, subject: input.subject?.trim() || null, body: cleanBody, isDefault: Boolean(input.isDefault), isActive: true, createdById: input.performedBy?.id || null, createdByName: actorName, createdByRole: actorRole, createdVia: "MANUAL", updatedById: input.performedBy?.id || null, updatedByName: actorName, updatedByRole: actorRole })
    .returning();
  await db.insert(auditLogs).values({ action: "MESSAGE_TEMPLATE_CREATED", category: "MESSAGING", performedBy: actorName, performedById: input.performedBy?.id || null, performedByName: actorName, performedByRole: actorRole, source: "MANUAL", details: `Created message template "${cleanName}" (${category}/${channel})` });
  return created;
}

export async function deleteMessageTemplate(id: string, performedBy?: { id?: string; name?: string; role?: string }) {
  await ensureDatabaseAndTablesExist();
  const [updated] = await db.update(messageTemplates).set({ isActive: false, updatedAt: new Date() }).where(eq(messageTemplates.id, id)).returning();
  if (!updated) throw new Error("Template not found.");
  const actorName = performedBy?.name || "Admin";
  await db.insert(auditLogs).values({ action: "MESSAGE_TEMPLATE_DELETED", category: "MESSAGING", performedBy: actorName, performedById: performedBy?.id || null, performedByName: actorName, performedByRole: performedBy?.role || "ADMIN", source: "MANUAL", details: `Removed message template "${updated.name}"` });
  return updated;
}
