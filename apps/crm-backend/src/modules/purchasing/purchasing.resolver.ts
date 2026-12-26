import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { PurchasingService } from "./purchasing.service";

@Resolver()
export class PurchasingResolver {
  constructor(private readonly purchasingService: PurchasingService) {}

  @Query(() => [GraphQLJSON])
  async suppliers() { return await this.purchasingService.listSuppliers(); }

  @Query(() => GraphQLJSON, { nullable: true })
  async supplierDetail(@Args("supplierId") supplierId: string) {
    return await this.purchasingService.supplierDetail(supplierId);
  }

  @Mutation(() => GraphQLJSON)
  async saveSupplier(@Args("input", { type: () => GraphQLJSON }) input: Parameters<PurchasingService["upsertSupplier"]>[0]) {
    return await this.purchasingService.upsertSupplier(input);
  }

  @Mutation(() => GraphQLJSON)
  async disableSupplier(@Args("supplierId") supplierId: string) {
    return await this.purchasingService.removeSupplier(supplierId);
  }

  @Query(() => [GraphQLJSON])
  async purchaseOrders() { return await this.purchasingService.listPurchaseOrders(); }

  @Mutation(() => GraphQLJSON)
  async createPurchaseOrder(@Args("input", { type: () => GraphQLJSON }) input: Parameters<PurchasingService["createPo"]>[0]) {
    return await this.purchasingService.createPo(input);
  }

  @Mutation(() => GraphQLJSON)
  async cancelPurchaseOrder(@Args("poId") poId: string) {
    return await this.purchasingService.cancelPo(poId);
  }

  @Mutation(() => GraphQLJSON)
  async receivePurchaseOrder(
    @Args("poId") poId: string,
    @Args("items", { type: () => [GraphQLJSON] }) items: Array<{ poItemId: string; receiveQty: number }>,
    @Args("performedBy", { type: () => GraphQLJSON }) performedBy: { id?: string; name: string; role?: string },
    @Args("updateCostPrice", { nullable: true }) updateCostPrice?: boolean
  ) {
    return await this.purchasingService.receivePo(poId, items, performedBy, updateCostPrice ?? true);
  }

  @Mutation(() => GraphQLJSON)
  async recordSupplierPayment(
    @Args("supplierId") supplierId: string,
    @Args("amount") amount: number,
    @Args("paymentMethod") paymentMethod: string,
    @Args("notes", { nullable: true }) notes?: string,
    @Args("purchaseOrderId", { nullable: true }) purchaseOrderId?: string
  ) {
    return await this.purchasingService.paySupplier(supplierId, amount, paymentMethod, notes, purchaseOrderId);
  }
}
