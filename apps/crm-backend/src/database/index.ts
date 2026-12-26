import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, types, type PoolConfig } from "pg";
import * as schema from "./schema/index";
import { env } from "./env";

types.setTypeParser(1114, (val: string) => new Date(val.replace(" ", "T")));

export function parseDbConfig(rawUrl: string): PoolConfig {
  if (!rawUrl || typeof rawUrl !== "string") {
    throw new Error("Cannot parse database configuration: URL is missing or empty.");
  }

  try {
    const url = new URL(rawUrl);
    if (!url.hostname) {
      throw new Error(`Database connection string missing host in: "${rawUrl}"`);
    }

    const database = url.pathname.replace(/^\//, "");
    if (!database) {
      throw new Error(`Database connection string missing database name in: "${rawUrl}"`);
    }

    return {
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      host: url.hostname,
      port: url.port ? parseInt(url.port, 10) : 5432,
      database,
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes("Database connection string")) {
      throw error;
    }
    throw new Error(
      `Failed to parse PostgreSQL connection URL: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __dbPool: Pool | undefined;
}

const pool = global.__dbPool || new Pool(parseDbConfig(env.DATABASE_URL));

if (env.NODE_ENV !== "production") {
  global.__dbPool = pool;
}

export const db = drizzle(pool, { schema });
export { pool, env };
export * from "./schema/index";
export * from "./setup";
export * from "./auto-migrate";
export * from "./queries";
export * from "./config-queries";
export * from "./setup-queries";
export * from "./seeds";
export * from "./backup";
export * from "./auth";
export * from "./preferences";
export * from "./catalog-queries";
export * from "./product-queries";
export * from "./catalog-mutations";
export * from "./bulk-import-operations";
export * from "./catalog-operations";
export * from "./category-import-operations";
export * from "./stock-operations";
export * from "./unit-operations";
export * from "./pos-queries";
export * from "./pos-operations";
export * from "./pos-returns";
export * from "./purchasing-operations";
export * from "./purchasing-queries";
export * from "./pos-order-customer";
export * from "./pos-customer-operations";
export * from "./customer-operations";
export * from "./customer-tradespeople";
export * from "./activity-queries";
export * from "./pos-fulfillment";
export * from "./reports-queries";
export * from "./report-schedule-queries";
export * from "./finance-config-queries";
export * from "./customer-ledger-operations";
export * from "./template-queries";
export * from "./backup-operations";
export * from "./industry-taxonomy-seeds";
export * from "./tiles-and-reasons-seeds";
export * from "./tiles-and-reasons-queries";
export { eq, and, or, inArray, desc, asc } from "drizzle-orm";
