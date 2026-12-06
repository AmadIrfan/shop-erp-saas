import { Controller, Get } from "@nestjs/common";
import { sql } from "drizzle-orm";
import { db } from "@/database";

@Controller("health")
export class HealthController {
  @Get()
  async check() {
    let dbOk = false;
    let dbError: string | undefined;
    try {
      await db.execute(sql`SELECT 1`);
      dbOk = true;
    } catch (err) {
      dbError = err instanceof Error ? err.message : String(err);
    }

    return {
      status: dbOk ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      database: dbOk ? "connected" : "disconnected",
      ...(dbError ? { dbError } : {}),
    };
  }
}
