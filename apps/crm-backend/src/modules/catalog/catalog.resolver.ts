import { Resolver, Query, Mutation, Args, Int } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import type {
  CreateProductInput,
  UpdateProductInput,
  SaveCategoryInput,
  TaxonomyPresetSubcategory,
  CreateUnitInput,
  BulkImportInput,
  SaveUnitPayload,
} from "@/database";
import { CatalogService } from "./catalog.service";

@Resolver()
export class CatalogResolver {
  constructor(private readonly catalogService: CatalogService) {}

  @Query(() => GraphQLJSON)
  async catalogMetadata() {
    return await this.catalogService.getMetadata();
  }

  @Query(() => [GraphQLJSON])
  async auditReasons(@Args("category", { nullable: true }) category?: string) {
    return await this.catalogService.getAuditReasons(category);
  }

  @Query(() => [GraphQLJSON])
  taxonomyPresets() {
    return this.catalogService.getTaxonomyPresets();
  }

  @Query(() => [GraphQLJSON])
  async allCategoryActivities(
    @Args("limit", { type: () => Int, nullable: true }) limit?: number
  ) {
    return await this.catalogService.getAllCategoryActivities(limit ?? 60);
  }

  @Query(() => [GraphQLJSON])
  async categories(
    @Args("includeInactive", { nullable: true }) includeInactive?: boolean,
    @Args("includeDeleted", { nullable: true }) includeDeleted?: boolean
  ) {
    return await this.catalogService.getCategories({
      includeInactive: Boolean(includeInactive),
      includeDeleted: Boolean(includeDeleted),
    });
  }

  @Query(() => GraphQLJSON, { nullable: true })
  async category(@Args("id") id: string) {
    return await this.catalogService.getCategoryById(id);
  }

  @Query(() => [GraphQLJSON])
  async categoryActivities(@Args("id") id: string) {
    return await this.catalogService.getCategoryActivities(id);
  }

  @Query(() => [GraphQLJSON])
  async products(
    @Args("query", { nullable: true }) query?: string,
    @Args("categoryId", { nullable: true }) categoryId?: string,
    @Args("subcategoryId", { nullable: true }) subcategoryId?: string
  ) {
    return await this.catalogService.getProducts({
      query,
      categoryId: categoryId === "ALL" ? undefined : categoryId,
      subcategoryId,
    });
  }

  @Query(() => GraphQLJSON, { nullable: true })
  async product(@Args("id") id: string) {
    return await this.catalogService.getProductById(id);
  }

  @Query(() => [GraphQLJSON])
  async productActivities(@Args("id") id: string) {
    return await this.catalogService.getActivities(id);
  }

  @Mutation(() => GraphQLJSON)
  async saveCategory(
    @Args("input", { type: () => GraphQLJSON }) input: SaveCategoryInput
  ) {
    return await this.catalogService.saveCategory(input);
  }

  @Mutation(() => GraphQLJSON)
  async updateCategoryStatus(
    @Args("id") id: string,
    @Args("isActive") isActive: boolean
  ) {
    return await this.catalogService.updateCategoryStatus(id, isActive);
  }

  @Mutation(() => GraphQLJSON)
  async reorderCategories(
    @Args("items", { type: () => [GraphQLJSON] })
    items: Array<{ id: string; displayOrder: number }>
  ) {
    return await this.catalogService.reorderCategories(items || []);
  }

  @Mutation(() => [GraphQLJSON])
  async importSubcategories(
    @Args("id") id: string,
    @Args("subcategories", { type: () => [GraphQLJSON] })
    subcategories: TaxonomyPresetSubcategory[]
  ) {
    return await this.catalogService.importSubcategories(id, subcategories || []);
  }

  @Mutation(() => GraphQLJSON)
  async softDeleteCategory(@Args("id") id: string) {
    return await this.catalogService.softDeleteCategory(id);
  }

  @Mutation(() => GraphQLJSON)
  async restoreCategory(@Args("id") id: string) {
    return await this.catalogService.restoreCategory(id);
  }

  @Mutation(() => GraphQLJSON)
  async createProduct(
    @Args("input", { type: () => GraphQLJSON }) input: CreateProductInput
  ) {
    return await this.catalogService.createProduct(input);
  }

  @Mutation(() => GraphQLJSON)
  async updateProduct(
    @Args("id") id: string,
    @Args("input", { type: () => GraphQLJSON })
    input: Omit<UpdateProductInput, "productId">
  ) {
    return await this.catalogService.updateProduct({
      ...input,
      productId: id,
    });
  }

  @Mutation(() => GraphQLJSON)
  async createUnit(
    @Args("input", { type: () => GraphQLJSON }) input: CreateUnitInput
  ) {
    return await this.catalogService.createUnit(input);
  }

  @Query(() => [GraphQLJSON])
  async allUnits() {
    return await this.catalogService.getAllUnits();
  }

  @Mutation(() => GraphQLJSON)
  async saveUnit(@Args("input", { type: () => GraphQLJSON }) input: SaveUnitPayload) {
    return await this.catalogService.saveUnit(input);
  }

  @Mutation(() => GraphQLJSON)
  async toggleUnitStatus(@Args("id") id: string, @Args("isActive") isActive: boolean) {
    return await this.catalogService.toggleUnitStatus(id, isActive);
  }

  @Mutation(() => GraphQLJSON)
  async migrateAndDeleteUnit(
    @Args("input", { type: () => GraphQLJSON })
    input: { sourceUnitId: string; targetUnitId?: string; deleteSource?: boolean; performedBy: { id?: string; name: string; email?: string } }
  ) {
    return await this.catalogService.migrateAndDeleteUnit(input);
  }

  @Mutation(() => GraphQLJSON)
  async bulkUpdateProductStatus(
    @Args("input", { type: () => GraphQLJSON })
    input: { productIds: string[]; isActive: boolean; reason?: string; performedBy: { id?: string; name: string; email?: string } }
  ) {
    return await this.catalogService.bulkUpdateProductStatus(input);
  }

  @Mutation(() => GraphQLJSON)
  async bulkImportProducts(
    @Args("input", { type: () => GraphQLJSON }) input: BulkImportInput
  ) {
    return await this.catalogService.bulkImportProducts(input);
  }
}
