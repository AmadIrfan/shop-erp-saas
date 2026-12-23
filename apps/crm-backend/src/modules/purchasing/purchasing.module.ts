import { Module } from "@nestjs/common";
import { RedisCacheService } from "@/common/redis-cache.service";
import { PurchasingService } from "./purchasing.service";
import { PurchasingResolver } from "./purchasing.resolver";

@Module({
  providers: [RedisCacheService, PurchasingService, PurchasingResolver],
  exports: [PurchasingService],
})
export class PurchasingModule {}
