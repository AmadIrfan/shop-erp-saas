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

@Module({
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
  ],
})
export class AppModule {}
