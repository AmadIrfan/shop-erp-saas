import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import type { CreatePosOrderInput, SaveCustomerProfileInput, UpsertPosCustomerInput } from "@/database";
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

  @Query(() => GraphQLJSON)
  async orderDetails(@Args("id") id: string) {
    return await this.posService.getOrderDetails(id);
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

  @Query(() => [GraphQLJSON])
  async customersDirectory(
    @Args("search", { nullable: true }) search?: string,
    @Args("tier", { nullable: true }) tier?: string
  ) {
    return await this.posService.getCustomersDirectory(search, tier);
  }

  @Query(() => GraphQLJSON)
  async customerDetails(@Args("id") id: string) {
    return await this.posService.getCustomerDetails(id);
  }

  @Mutation(() => GraphQLJSON)
  async saveCustomerProfile(@Args("input", { type: () => GraphQLJSON }) input: SaveCustomerProfileInput) {
    return await this.posService.saveCustomerProfile(input);
  }

  @Mutation(() => GraphQLJSON)
  async softDeleteCustomer(@Args("id") id: string) {
    return await this.posService.softDeleteCustomer(id);
  }

  @Query(() => [GraphQLJSON])
  async globalActivities(@Args("module", { nullable: true }) module?: string) {
    return await this.posService.getGlobalActivities(module);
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
    @Args("fulfillmentStatus") fulfillmentStatus: "TO_COLLECT" | "COLLECTING" | "READY_TO_DELIVER" | "DELIVERED" | "ARCHIVED",
    @Args("performedBy", { type: () => GraphQLJSON }) performedBy: { id?: string; name: string }
  ) {
    return await this.posService.updateFulfillmentStatus(orderId, fulfillmentStatus, performedBy);
  }

  @Query(() => [GraphQLJSON])
  async orderFulfillmentHistory(@Args("orderId") orderId: string) {
    return await this.posService.getFulfillmentHistory(orderId);
  }

  @Mutation(() => GraphQLJSON)
  async createSalesReturn(@Args("input", { type: () => GraphQLJSON }) input: Parameters<PosService["createReturn"]>[0]) {
    return await this.posService.createReturn(input);
  }

  @Query(() => [GraphQLJSON])
  async orderReturns(@Args("orderId") orderId: string) {
    return await this.posService.getReturns(orderId);
  }

  @Mutation(() => GraphQLJSON)
  async collectOrderPayment(
    @Args("orderId") orderId: string,
    @Args("payments", { type: () => [GraphQLJSON] }) payments: Array<{ paymentMethodCode: string; amount: number; reference?: string }>,
    @Args("performedBy", { type: () => GraphQLJSON }) performedBy: { id?: string; name: string }
  ) {
    return await this.posService.collectPayment(orderId, payments, performedBy);
  }

  @Mutation(() => GraphQLJSON)
  async addCustomerPendingBill(
    @Args("input", { type: () => GraphQLJSON }) input: Parameters<PosService["addPendingBill"]>[0]
  ) {
    return await this.posService.addPendingBill(input);
  }

  @Mutation(() => GraphQLJSON)
  async recordCustomerPayment(
    @Args("input", { type: () => GraphQLJSON }) input: Parameters<PosService["recordPayment"]>[0]
  ) {
    return await this.posService.recordPayment(input);
  }

  @Mutation(() => GraphQLJSON)
  async assignOrderCustomer(
    @Args("orderId") orderId: string,
    @Args("customerId") customerId: string,
    @Args("performedBy", { type: () => GraphQLJSON }) performedBy: { id?: string; name: string; email?: string }
  ) {
    return await this.posService.assignCustomer(orderId, customerId, performedBy);
  }

  @Query(() => GraphQLJSON)
  async tradespeopleDirectory() {
    return await this.posService.listTradespeople();
  }

  @Query(() => GraphQLJSON)
  async customerTradespersonLinks(@Args("personId") personId: string) {
    return await this.posService.getTradespersonLinks(personId);
  }

  @Mutation(() => GraphQLJSON)
  async linkCustomerTradesperson(
    @Args("input", { type: () => GraphQLJSON }) input: { customerId: string; tradespersonId: string; roleLabel?: string; notes?: string }
  ) {
    return await this.posService.linkTradesperson(input);
  }

  @Mutation(() => GraphQLJSON)
  async unlinkCustomerTradesperson(
    @Args("customerId") customerId: string,
    @Args("tradespersonId") tradespersonId: string
  ) {
    return await this.posService.unlinkTradesperson(customerId, tradespersonId);
  }

  @Mutation(() => GraphQLJSON)
  async assignOrderTradesperson(
    @Args("orderId") orderId: string,
    @Args("tradespersonId", { nullable: true }) tradespersonId?: string
  ) {
    return await this.posService.assignTradesperson(orderId, tradespersonId);
  }
}
