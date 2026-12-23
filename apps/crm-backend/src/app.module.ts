import { Module } from "@nestjs/common";
import { GraphQLModule } from "@nestjs/graphql";
import { MercuriusDriver, MercuriusDriverConfig } from "@nestjs/mercurius";
import { DatabaseModule } from "./modules/database/database.module";
import { CatalogModule } from "./modules/catalog/catalog.module";
import { StockModule } from "./modules/stock/stock.module";
import { PreferencesModule } from "./modules/preferences/preferences.module";
import { SetupModule } from "./modules/setup/setup.module";
import { AuthModule } from "./modules/auth/auth.module";
import { DashboardModule } from "./modules/dashboard/dashboard.module";
import { PosModule } from "./modules/pos/pos.module";
import { MessagingModule } from "./modules/messaging/messaging.module";
import { ReportsModule } from "./modules/reports/reports.module";
import { BackupsModule } from "./modules/backups/backups.module";
import { MediaModule } from "./modules/media/media.module";
import { LogsModule } from "./modules/logs/logs.module";
import { PurchasingModule } from "./modules/purchasing/purchasing.module";
import { HealthController } from "./common/health.controller";

@Module({
  controllers: [HealthController],
  imports: [
    GraphQLModule.forRoot<MercuriusDriverConfig>({
      driver: MercuriusDriver,
      autoSchemaFile: true,
      path: "/graphql",
      graphiql: process.env.NODE_ENV !== "production",
    }),
    DatabaseModule,
    CatalogModule,
    StockModule,
    PreferencesModule,
    SetupModule,
    AuthModule,
    DashboardModule,
    PosModule,
    MessagingModule,
    ReportsModule,
    BackupsModule,
    MediaModule,
    LogsModule,
    PurchasingModule,
  ],
})
export class AppModule {}
