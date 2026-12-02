import { text, uuid } from "drizzle-orm/pg-core";

/**
 * Shared provenance columns tracking who created/updated a record,
 * their role/designation (e.g. OWNER, ADMIN, MANAGER, CASHIER),
 * and how it entered the system (MANUAL, CSV_IMPORT, POS_QUICK_CREATE, API, SEED).
 */
export const provenanceColumns = {
  createdById: uuid("created_by_id"),
  createdByName: text("created_by_name"),
  createdByRole: text("created_by_role"),
  createdVia: text("created_via").notNull().default("MANUAL"),
  updatedById: uuid("updated_by_id"),
  updatedByName: text("updated_by_name"),
  updatedByRole: text("updated_by_role"),
};
