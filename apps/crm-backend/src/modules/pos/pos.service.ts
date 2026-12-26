import { Injectable } from "@nestjs/common";
import { RedisCacheService } from "@/common/redis-cache.service";
import {
  getPosMetadata,
  getOrdersList,
  getOrderDetails,
  createPosOrder,
  voidPosOrder,
  createSalesReturn,
  getOrderReturns,
  assignOrderCustomer,
  toggleOrderItemCollected,
  updateOrderFulfillmentStatus,
  getOrderFulfillmentHistory,
  collectOrderPayment,
  searchPosCustomers,
  upsertPosCustomer,
  getCustomersDirectory,
  getCustomerDetails,
  saveCustomerProfile,
  softDeleteCustomer,
  getGlobalActivityFeed,
  addCustomerPendingBill,
  recordCustomerPayment,
  linkCustomerTradesperson,
  unlinkCustomerTradesperson,
  listTradespeopleDirectory,
  getTradespersonConnections,
  assignOrderTradesperson,
  type CreatePosOrderInput,
  type UpsertPosCustomerInput,
  type SaveCustomerProfileInput,
} from "@/database";

@Injectable()
export class PosService {
  constructor(private readonly cache: RedisCacheService) {}

  async getMetadata() {
    const cacheKey = "pos:metadata";
    const cached = await this.cache.get<Record<string, unknown>>(cacheKey);
    if (cached) return cached;
    const data = await getPosMetadata();
    await this.cache.set(cacheKey, data, 120);
    return data;
  }

  async getOrders(status?: string) {
    return await getOrdersList(status);
  }

  async getOrderDetails(id: string) {
    return await getOrderDetails(id);
  }

  async createOrder(input: CreatePosOrderInput) {
    const res = await createPosOrder(input);
    await this.cache.invalidatePrefix("catalog:");
    await this.cache.invalidatePrefix("pos:");
    return res;
  }

  async voidOrder(orderId: string, reason: string, performedBy: { id?: string; name: string; email?: string }) {
    const res = await voidPosOrder(orderId, reason, performedBy);
    await this.cache.invalidatePrefix("catalog:");
    await this.cache.invalidatePrefix("pos:");
    return res;
  }

  async assignCustomer(orderId: string, customerId: string, performedBy: { id?: string; name: string; email?: string }) {
    const res = await assignOrderCustomer(orderId, customerId, performedBy);
    await this.cache.invalidatePrefix("pos:");
    return res;
  }

  async toggleItemCollected(itemId: string, isCollected: boolean, performedBy: { id?: string; name: string }) {
    return await toggleOrderItemCollected(itemId, isCollected, performedBy);
  }

  async updateFulfillmentStatus(
    orderId: string,
    fulfillmentStatus: "TO_COLLECT" | "COLLECTING" | "READY_TO_DELIVER" | "DELIVERED" | "ARCHIVED",
    performedBy: { id?: string; name: string }
  ) {
    return await updateOrderFulfillmentStatus(orderId, fulfillmentStatus, performedBy);
  }

  async getFulfillmentHistory(orderId: string) {
    return await getOrderFulfillmentHistory(orderId);
  }

  async createReturn(input: Parameters<typeof createSalesReturn>[0]) {
    const res = await createSalesReturn(input);
    await this.cache.invalidatePrefix("catalog:");
    await this.cache.invalidatePrefix("pos:");
    return res;
  }

  async getReturns(orderId: string) {
    return await getOrderReturns(orderId);
  }

  async collectPayment(
    orderId: string,
    payments: Array<{ paymentMethodCode: string; amount: number; reference?: string }>,
    performedBy: { id?: string; name: string }
  ) {
    const res = await collectOrderPayment(orderId, payments, performedBy);
    await this.cache.invalidatePrefix("pos:");
    return res;
  }

  async addPendingBill(input: Parameters<typeof addCustomerPendingBill>[0]) {
    const res = await addCustomerPendingBill(input);
    await this.cache.invalidatePrefix("pos:");
    return res;
  }

  async recordPayment(input: Parameters<typeof recordCustomerPayment>[0]) {
    const res = await recordCustomerPayment(input);
    await this.cache.invalidatePrefix("pos:");
    return res;
  }

  async searchCustomers(query?: string) {
    return await searchPosCustomers(query);
  }

  async upsertCustomer(input: UpsertPosCustomerInput) {
    return await upsertPosCustomer(input);
  }

  async getCustomersDirectory(search?: string, tier?: string) {
    return await getCustomersDirectory(search, tier);
  }

  async getCustomerDetails(id: string) {
    return await getCustomerDetails(id);
  }

  async saveCustomerProfile(input: SaveCustomerProfileInput) {
    return await saveCustomerProfile(input);
  }

  async softDeleteCustomer(id: string) {
    return await softDeleteCustomer(id);
  }

  async getGlobalActivities(moduleFilter?: string) {
    return await getGlobalActivityFeed(moduleFilter);
  }

  async linkTradesperson(input: { customerId: string; tradespersonId: string; roleLabel?: string; notes?: string }) {
    return await linkCustomerTradesperson(input);
  }

  async unlinkTradesperson(customerId: string, tradespersonId: string) {
    return await unlinkCustomerTradesperson(customerId, tradespersonId);
  }

  async listTradespeople() {
    return await listTradespeopleDirectory();
  }

  async getTradespersonLinks(personId: string) {
    return await getTradespersonConnections(personId);
  }

  async assignTradesperson(orderId: string, tradespersonId?: string) {
    return await assignOrderTradesperson(orderId, tradespersonId || null);
  }
}
