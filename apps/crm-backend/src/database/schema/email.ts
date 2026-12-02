import { pgTable, uuid, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const emailAccounts = pgTable("email_accounts", {
  id: uuid("id").defaultRandom().primaryKey(),
  label: text("label").notNull(),
  provider: text("provider").notNull().default("GOOGLE_SMTP"),
  emailAddress: text("email_address").notNull(),
  smtpHost: text("smtp_host").notNull().default("smtp.gmail.com"),
  smtpPort: integer("smtp_port").notNull().default(587),
  imapHost: text("imap_host"),
  imapPort: integer("imap_port").default(993),
  envPasswordKey: text("env_password_key").notNull().default("SMTP_PASS"),
  isDefault: boolean("is_default").notNull().default(false),
  isEnabled: boolean("is_enabled").notNull().default(true),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type EmailAccount = typeof emailAccounts.$inferSelect;
export type NewEmailAccount = typeof emailAccounts.$inferInsert;
