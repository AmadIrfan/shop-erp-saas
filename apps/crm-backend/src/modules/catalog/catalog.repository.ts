import { Injectable } from "@nestjs/common";
import {
  getProducts,
  getProductById,
  getUnitsOfMeasure,
  createUnitOfMeasure,
  getCategoriesHierarchy,
  getCategoryById,
  getCategoryActivities,
  getAllCategoryActivities,
  updateCategoryStatus,
  softDeleteCategory,
  restoreCategory,
  reorderCategories,
  createProduct,
  updateProduct,
  bulkImportProducts,
  saveCategory,
  importSubcategories,
  INDUSTRY_TAXONOMY_PRESETS,
  getProductActivities,
  getDatabaseAuditReasons,
  getAllUnitsWithCounts,
  saveUnitOfMeasure,
  toggleUnitStatus,
  migrateAndDeleteUnit,
  bulkUpdateProductStatus,
  type CreateProductInput,
  type UpdateProductInput,
  type SaveCategoryInput,
  type ProductFilterOptions,
  type TaxonomyPresetSubcategory,
  type CreateUnitInput,
  type BulkImportInput,
  type SaveUnitPayload,
} from "@/database";

@Injectable()
export class CatalogRepository {
  async findAllProducts(options: ProductFilterOptions = {}) {
    return await getProducts(options);
  }

  getTaxonomyPresets() {
    return INDUSTRY_TAXONOMY_PRESETS;
  }

  async importSubcategories(parentId: string, items: TaxonomyPresetSubcategory[]) {
    return await importSubcategories(parentId, items);
  }

  async findProductById(id: string) {
    return await getProductById(id);
  }

  async findUnits() {
    return await getUnitsOfMeasure();
  }

  async createUnit(input: CreateUnitInput) {
    return await createUnitOfMeasure(input);
  }

  async bulkImport(input: BulkImportInput) {
    return await bulkImportProducts(input);
  }

  async findCategoriesHierarchy(options?: { includeInactive?: boolean; includeDeleted?: boolean }) {
    return await getCategoriesHierarchy(options);
  }

  async findCategoryById(id: string) {
    return await getCategoryById(id);
  }

  async findCategoryActivities(categoryId: string) {
    return await getCategoryActivities(categoryId);
  }

  async findAllCategoryActivities(limit?: number) {
    return await getAllCategoryActivities(limit);
  }

  async updateCategoryStatus(id: string, isActive: boolean) {
    return await updateCategoryStatus(id, isActive);
  }

  async softDeleteCategory(id: string) {
    return await softDeleteCategory(id);
  }

  async restoreCategory(id: string) {
    return await restoreCategory(id);
  }

  async reorderCategories(items: Array<{ id: string; displayOrder: number }>) {
    return await reorderCategories(items);
  }

  async create(input: CreateProductInput) {
    return await createProduct(input);
  }

  async update(input: UpdateProductInput) {
    return await updateProduct(input);
  }

  async saveCategoryItem(data: SaveCategoryInput) {
    return await saveCategory(data);
  }

  async findActivities(productId: string) {
    return await getProductActivities(productId);
  }

  async findAuditReasons(category?: string) {
    return await getDatabaseAuditReasons(category);
  }

  async findAllUnitsWithCounts() {
    return await getAllUnitsWithCounts();
  }

  async saveUnit(input: SaveUnitPayload) {
    return await saveUnitOfMeasure(input);
  }

  async toggleUnit(id: string, isActive: boolean) {
    return await toggleUnitStatus(id, isActive);
  }

  async migrateUnit(params: { sourceUnitId: string; targetUnitId?: string; deleteSource?: boolean; performedBy: { id?: string; name: string; email?: string } }) {
    return await migrateAndDeleteUnit(params);
  }

  async bulkUpdateProductsStatus(params: { productIds: string[]; isActive: boolean; reason?: string; performedBy: { id?: string; name: string; email?: string } }) {
    return await bulkUpdateProductStatus(params);
  }
}
