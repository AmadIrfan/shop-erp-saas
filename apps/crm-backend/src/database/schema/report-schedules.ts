import { pgTable, uuid, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const reportSchedules = pgTable("report_schedules", {
  id: uuid("id").defaultRandom().primaryKey(),
  isEnabled: boolean("is_enabled").default(false).notNull(),
  frequency: text("frequency").default("DAILY").notNull(),
  sendTime: text("send_time").default("21:00").notNull(),
  channel: text("channel").default("WHATSAPP").notNull(),
  recipientPhone: text("recipient_phone"),
  recipientEmail: text("recipient_email"),
  includeTopProducts: boolean("include_top_products").default(true).notNull(),
  includePaymentBreakdown: boolean("include_payment_breakdown").default(true).notNull(),
  lastSentAt: timestamp("last_sent_at"),
  lastStatus: text("last_status"),
  lastError: text("last_error"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
