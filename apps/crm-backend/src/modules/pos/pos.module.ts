import { Module } from "@nestjs/common";
import { RedisCacheService } from "@/common/redis-cache.service";
import { PosService } from "./pos.service";
import { PosResolver } from "./pos.resolver";

@Module({
  providers: [RedisCacheService, PosService, PosResolver],
  exports: [PosService],
})
export class PosModule {}
