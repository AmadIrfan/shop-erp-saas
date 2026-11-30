import { Injectable } from "@nestjs/common";
import { RedisCacheService } from "@/common/redis-cache.service";
import { CatalogRepository } from "./catalog.repository";
import type {
  CreateProductInput,
  UpdateProductInput,
  SaveCategoryInput,
  ProductFilterOptions,
  TaxonomyPresetSubcategory,
  CreateUnitInput,
  BulkImportInput,
  SaveUnitPayload,
} from "@/database";

@Injectable()
export class CatalogService {
  constructor(
    private readonly catalogRepo: CatalogRepository,
    private readonly cache: RedisCacheService
  ) {}

  async getMetadata() {
    const cacheKey = "catalog:metadata";
    const cached = await this.cache.get<Record<string, unknown>>(cacheKey);
    if (cached) return cached;

    const [units, categories, auditReasons] = await Promise.all([
      this.catalogRepo.findUnits(),
      this.catalogRepo.findCategoriesHierarchy({ includeInactive: true }),
      this.catalogRepo.findAuditReasons(),
    ]);
    const payload = { units, categories, auditReasons };
    await this.cache.set(cacheKey, payload, 300);
    return payload;
  }

  async getProducts(options: ProductFilterOptions = {}) {
    const cacheKey = `catalog:products:${JSON.stringify(options)}`;
    const cached = await this.cache.get<unknown[]>(cacheKey);
    if (cached) return cached;

    const result = await this.catalogRepo.findAllProducts(options);
    await this.cache.set(cacheKey, result, 60);
    return result;
  }

  async getProductById(id: string) {
    return await this.catalogRepo.findProductById(id);
  }

  async createProduct(input: CreateProductInput) {
    const res = await this.catalogRepo.create(input);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async updateProduct(input: UpdateProductInput) {
    const res = await this.catalogRepo.update(input);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async saveCategory(data: SaveCategoryInput) {
    const res = await this.catalogRepo.saveCategoryItem(data);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  getTaxonomyPresets() {
    return this.catalogRepo.getTaxonomyPresets();
  }

  async importSubcategories(parentId: string, items: TaxonomyPresetSubcategory[]) {
    const res = await this.catalogRepo.importSubcategories(parentId, items);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async getCategories(options?: { includeInactive?: boolean; includeDeleted?: boolean }) {
    const cacheKey = `catalog:categories:${JSON.stringify(options || {})}`;
    const cached = await this.cache.get<unknown[]>(cacheKey);
    if (cached) return cached;

    const result = await this.catalogRepo.findCategoriesHierarchy(options);
    await this.cache.set(cacheKey, result, 300);
    return result;
  }

  async getCategoryById(id: string) {
    return await this.catalogRepo.findCategoryById(id);
  }

  async updateCategoryStatus(id: string, isActive: boolean) {
    const res = await this.catalogRepo.updateCategoryStatus(id, isActive);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async softDeleteCategory(id: string) {
    const res = await this.catalogRepo.softDeleteCategory(id);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async restoreCategory(id: string) {
    const res = await this.catalogRepo.restoreCategory(id);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async reorderCategories(items: Array<{ id: string; displayOrder: number }>) {
    const res = await this.catalogRepo.reorderCategories(items);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async getCategoryActivities(categoryId: string) {
    return await this.catalogRepo.findCategoryActivities(categoryId);
  }

  async getAllCategoryActivities(limit?: number) {
    return await this.catalogRepo.findAllCategoryActivities(limit);
  }

  async getActivities(productId: string) {
    return await this.catalogRepo.findActivities(productId);
  }

  async getAuditReasons(category?: string) {
    return await this.catalogRepo.findAuditReasons(category);
  }

  async createUnit(input: CreateUnitInput) {
    const res = await this.catalogRepo.createUnit(input);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async bulkImportProducts(input: BulkImportInput) {
    const res = await this.catalogRepo.bulkImport(input);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async getAllUnits() {
    return await this.catalogRepo.findAllUnitsWithCounts();
  }

  async saveUnit(input: SaveUnitPayload) {
    const res = await this.catalogRepo.saveUnit(input);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async toggleUnitStatus(id: string, isActive: boolean) {
    const res = await this.catalogRepo.toggleUnit(id, isActive);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async migrateAndDeleteUnit(params: { sourceUnitId: string; targetUnitId?: string; deleteSource?: boolean; performedBy: { id?: string; name: string; email?: string } }) {
    const res = await this.catalogRepo.migrateUnit(params);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async bulkUpdateProductStatus(params: { productIds: string[]; isActive: boolean; reason?: string; performedBy: { id?: string; name: string; email?: string } }) {
    const res = await this.catalogRepo.bulkUpdateProductsStatus(params);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }
}
