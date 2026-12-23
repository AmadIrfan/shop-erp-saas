import { Module } from "@nestjs/common";
import { RedisCacheService } from "@/common/redis-cache.service";
import { PreferencesService } from "./preferences.service";
import { PreferencesResolver } from "./preferences.resolver";

@Module({
  providers: [RedisCacheService, PreferencesService, PreferencesResolver],
  exports: [PreferencesService],
})
export class PreferencesModule {}

