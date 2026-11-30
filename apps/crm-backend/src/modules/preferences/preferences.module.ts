import { Module } from "@nestjs/common";
import { PreferencesService } from "./preferences.service";
import { PreferencesResolver } from "./preferences.resolver";

@Module({
  providers: [PreferencesService, PreferencesResolver],
  exports: [PreferencesService],
})
export class PreferencesModule {}

