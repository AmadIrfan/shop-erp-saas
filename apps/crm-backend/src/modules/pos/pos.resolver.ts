import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import type { CreatePosOrderInput, UpsertPosCustomerInput } from "@/database";
import { PosService } from "./pos.service";

@Resolver()
export class PosResolver {
  constructor(private readonly posService: PosService) {}

  @Query(() => GraphQLJSON)
  async posMetadata() {
    return await this.posService.getMetadata();
  }

  @Query(() => [GraphQLJSON])
  async orders(@Args("status", { nullable: true }) status?: string) {
    return await this.posService.getOrders(status);
  }

  @Query(() => [GraphQLJSON])
  async posCustomers(@Args("query", { nullable: true }) query?: string) {
    return await this.posService.searchCustomers(query);
  }

  @Mutation(() => GraphQLJSON)
  async createPosOrder(@Args("input", { type: () => GraphQLJSON }) input: CreatePosOrderInput) {
    return await this.posService.createOrder(input);
  }

  @Mutation(() => GraphQLJSON)
  async upsertPosCustomer(@Args("input", { type: () => GraphQLJSON }) input: UpsertPosCustomerInput) {
    return await this.posService.upsertCustomer(input);
  }

  @Mutation(() => GraphQLJSON)
  async voidPosOrder(
    @Args("orderId") orderId: string,
    @Args("reason") reason: string,
    @Args("performedBy", { type: () => GraphQLJSON }) performedBy: { id?: string; name: string; email?: string }
  ) {
    return await this.posService.voidOrder(orderId, reason, performedBy);
  }

  @Mutation(() => GraphQLJSON)
  async toggleOrderItemCollected(
    @Args("itemId") itemId: string,
    @Args("isCollected") isCollected: boolean,
    @Args("performedBy", { type: () => GraphQLJSON }) performedBy: { id?: string; name: string }
  ) {
    return await this.posService.toggleItemCollected(itemId, isCollected, performedBy);
  }

  @Mutation(() => GraphQLJSON)
  async updateOrderFulfillmentStatus(
    @Args("orderId") orderId: string,
    @Args("fulfillmentStatus") fulfillmentStatus: "TO_COLLECT" | "COLLECTING" | "READY_TO_DELIVER" | "DELIVERED",
    @Args("performedBy", { type: () => GraphQLJSON }) performedBy: { id?: string; name: string }
  ) {
    return await this.posService.updateFulfillmentStatus(orderId, fulfillmentStatus, performedBy);
  }

  @Mutation(() => GraphQLJSON)
  async collectOrderPayment(
    @Args("orderId") orderId: string,
    @Args("payments", { type: () => [GraphQLJSON] }) payments: Array<{ paymentMethodCode: string; amount: number; reference?: string }>,
    @Args("performedBy", { type: () => GraphQLJSON }) performedBy: { id?: string; name: string }
  ) {
    return await this.posService.collectPayment(orderId, payments, performedBy);
  }
}
