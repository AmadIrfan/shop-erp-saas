import { Injectable } from "@nestjs/common";
import { RedisCacheService } from "@/common/redis-cache.service";
import {
  createPurchaseOrder,
  getAllPurchaseOrders,
  getAllSuppliers,
  receivePurchaseOrder,
  recordSupplierPayment,
  saveSupplier,
} from "@/database";

@Injectable()
export class PurchasingService {
  constructor(private readonly cache: RedisCacheService) {}

  async listSuppliers() { return await getAllSuppliers(); }
  async upsertSupplier(input: Parameters<typeof saveSupplier>[0]) { return await saveSupplier(input); }
  async listPurchaseOrders() { return await getAllPurchaseOrders(); }
  async createPo(input: Parameters<typeof createPurchaseOrder>[0]) { return await createPurchaseOrder(input); }

  async receivePo(
    poId: string,
    items: Array<{ poItemId: string; receiveQty: number }>,
    performedBy: { id?: string; name: string; role?: string }
  ) {
    const res = await receivePurchaseOrder(poId, items, performedBy);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async paySupplier(supplierId: string, amount: number, paymentMethod: string, notes?: string) {
    return await recordSupplierPayment(supplierId, amount, paymentMethod, notes);
  }
}
