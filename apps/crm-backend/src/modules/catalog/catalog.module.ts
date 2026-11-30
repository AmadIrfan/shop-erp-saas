import { Module } from "@nestjs/common";
import { RedisCacheService } from "@/common/redis-cache.service";
import { CatalogService } from "./catalog.service";
import { CatalogRepository } from "./catalog.repository";
import { CatalogResolver } from "./catalog.resolver";

@Module({
  providers: [RedisCacheService, CatalogService, CatalogRepository, CatalogResolver],
  exports: [CatalogService, CatalogRepository],
})
export class CatalogModule {}

