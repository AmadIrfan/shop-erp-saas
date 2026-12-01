import { Injectable } from "@nestjs/common";
import { RedisCacheService } from "@/common/redis-cache.service";
import {
  getPosMetadata,
  getOrdersList,
  createPosOrder,
  voidPosOrder,
  toggleOrderItemCollected,
  updateOrderFulfillmentStatus,
  collectOrderPayment,
  searchPosCustomers,
  upsertPosCustomer,
  type CreatePosOrderInput,
  type UpsertPosCustomerInput,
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

  async toggleItemCollected(itemId: string, isCollected: boolean, performedBy: { id?: string; name: string }) {
    return await toggleOrderItemCollected(itemId, isCollected, performedBy);
  }

  async updateFulfillmentStatus(
    orderId: string,
    fulfillmentStatus: "TO_COLLECT" | "COLLECTING" | "READY_TO_DELIVER" | "DELIVERED",
    performedBy: { id?: string; name: string }
  ) {
    return await updateOrderFulfillmentStatus(orderId, fulfillmentStatus, performedBy);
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

  async searchCustomers(query?: string) {
    return await searchPosCustomers(query);
  }

  async upsertCustomer(input: UpsertPosCustomerInput) {
    return await upsertPosCustomer(input);
  }
}
