import { Injectable } from "@nestjs/common";
import { RedisCacheService } from "@/common/redis-cache.service";
import {
  cancelPurchaseOrder,
  createPurchaseOrder,
  disableSupplier,
  getAllPurchaseOrders,
  getAllSuppliers,
  getSupplierDetail,
  receivePurchaseOrder,
  recordSupplierPayment,
  saveSupplier,
} from "@/database";

@Injectable()
export class PurchasingService {
  constructor(private readonly cache: RedisCacheService) {}

  async listSuppliers() { return await getAllSuppliers(); }
  async supplierDetail(supplierId: string) { return await getSupplierDetail(supplierId); }
  async upsertSupplier(input: Parameters<typeof saveSupplier>[0]) { return await saveSupplier(input); }
  async removeSupplier(supplierId: string) { return await disableSupplier(supplierId); }
  async listPurchaseOrders() { return await getAllPurchaseOrders(); }
  async createPo(input: Parameters<typeof createPurchaseOrder>[0]) { return await createPurchaseOrder(input); }
  async cancelPo(poId: string) { return await cancelPurchaseOrder(poId); }

  async receivePo(
    poId: string,
    items: Array<{ poItemId: string; receiveQty: number }>,
    performedBy: { id?: string; name: string; role?: string },
    updateCostPrice = true
  ) {
    const res = await receivePurchaseOrder(poId, items, performedBy, updateCostPrice);
    await this.cache.invalidatePrefix("catalog:");
    return res;
  }

  async paySupplier(supplierId: string, amount: number, paymentMethod: string, notes?: string, purchaseOrderId?: string) {
    return await recordSupplierPayment(supplierId, amount, paymentMethod, notes, purchaseOrderId);
  }
}
