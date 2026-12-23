import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { PurchasingService } from "./purchasing.service";

@Resolver()
export class PurchasingResolver {
  constructor(private readonly purchasingService: PurchasingService) {}

  @Query(() => [GraphQLJSON])
  async suppliers() { return await this.purchasingService.listSuppliers(); }

  @Mutation(() => GraphQLJSON)
  async saveSupplier(@Args("input", { type: () => GraphQLJSON }) input: Parameters<PurchasingService["upsertSupplier"]>[0]) {
    return await this.purchasingService.upsertSupplier(input);
  }

  @Query(() => [GraphQLJSON])
  async purchaseOrders() { return await this.purchasingService.listPurchaseOrders(); }

  @Mutation(() => GraphQLJSON)
  async createPurchaseOrder(@Args("input", { type: () => GraphQLJSON }) input: Parameters<PurchasingService["createPo"]>[0]) {
    return await this.purchasingService.createPo(input);
  }

  @Mutation(() => GraphQLJSON)
  async receivePurchaseOrder(
    @Args("poId") poId: string,
    @Args("items", { type: () => [GraphQLJSON] }) items: Array<{ poItemId: string; receiveQty: number }>,
    @Args("performedBy", { type: () => GraphQLJSON }) performedBy: { id?: string; name: string; role?: string }
  ) {
    return await this.purchasingService.receivePo(poId, items, performedBy);
  }

  @Mutation(() => GraphQLJSON)
  async recordSupplierPayment(
    @Args("supplierId") supplierId: string,
    @Args("amount") amount: number,
    @Args("paymentMethod") paymentMethod: string,
    @Args("notes", { nullable: true }) notes?: string
  ) {
    return await this.purchasingService.paySupplier(supplierId, amount, paymentMethod, notes);
  }
}
