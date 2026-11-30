import { Module, Global } from "@nestjs/common";
import { db, ensureDatabaseAndTablesExist } from "@/database";

export const DRIZZLE = "DRIZZLE_CLIENT";

@Global()
@Module({
  providers: [
    {
      provide: DRIZZLE,
      useFactory: async () => {
        await ensureDatabaseAndTablesExist();
        return db;
      },
    },
  ],
  exports: [DRIZZLE],
})
export class DatabaseModule {}
