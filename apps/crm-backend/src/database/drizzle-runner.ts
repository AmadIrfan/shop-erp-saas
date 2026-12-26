import * as fs from "fs";
import * as path from "path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Pool } from "pg";

export function resolveDrizzleFolder(): string {
  const candidates = [
    path.resolve(__dirname, "../../drizzle"),
    path.resolve(__dirname, "../../../drizzle"),
    path.join(process.cwd(), "drizzle"),
    path.join(process.cwd(), "apps", "crm-backend", "drizzle"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "meta", "_journal.json"))) {
      return dir;
    }
  }
  throw new Error(
    `Drizzle migrations folder not found. Checked: ${candidates.join(", ")}`
  );
}

export async function runDrizzleMigrations(pool: Pool): Promise<void> {
  const migrationsFolder = resolveDrizzleFolder();
  await migrate(drizzle(pool), { migrationsFolder });
}
