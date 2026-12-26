import * as crypto from "crypto";
import * as fs from "fs";
import * as path from "path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import type { Client, Pool } from "pg";

interface JournalEntry {
  idx: number;
  when: number;
  tag: string;
}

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

async function baselineExistingDatabaseIfNeeded(
  client: Client,
  migrationsFolder: string
): Promise<void> {
  const legacyRes = await client.query(
    `SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'setup_steps'`
  );
  if (legacyRes.rowCount === 0) return;

  const migTableRes = await client.query(
    `SELECT 1 FROM information_schema.tables WHERE table_schema = 'drizzle' AND table_name = '__drizzle_migrations'`
  );
  if (migTableRes.rowCount && migTableRes.rowCount > 0) {
    const countRes = await client.query(`SELECT COUNT(*)::int AS cnt FROM "drizzle"."__drizzle_migrations"`);
    if ((countRes.rows[0]?.cnt ?? 0) > 0) return;
  }

  await client.query(`CREATE SCHEMA IF NOT EXISTS "drizzle";`);
  await client.query(`
    CREATE TABLE IF NOT EXISTS "drizzle"."__drizzle_migrations" (
      "id" serial PRIMARY KEY,
      "hash" text NOT NULL,
      "created_at" bigint
    );
  `);

  const journalPath = path.join(migrationsFolder, "meta", "_journal.json");
  const journal = JSON.parse(fs.readFileSync(journalPath, "utf8")) as {
    entries: JournalEntry[];
  };

  for (const entry of journal.entries) {
    const sqlPath = path.join(migrationsFolder, `${entry.tag}.sql`);
    if (!fs.existsSync(sqlPath)) continue;
    const hash = crypto
      .createHash("sha256")
      .update(fs.readFileSync(sqlPath, "utf8"))
      .digest("hex");
    await client.query(
      `INSERT INTO "drizzle"."__drizzle_migrations" ("hash", "created_at") VALUES ($1, $2)`,
      [hash, entry.when]
    );
  }
  console.log(`[AutoMigrate] Baselined ${journal.entries.length} Drizzle migration(s) for existing database.`);
}

export async function runDrizzleMigrations(pool: Pool, client: Client): Promise<void> {
  const migrationsFolder = resolveDrizzleFolder();
  await baselineExistingDatabaseIfNeeded(client, migrationsFolder);
  await migrate(drizzle(pool), { migrationsFolder });
}
