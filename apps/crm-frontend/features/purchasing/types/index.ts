export interface SupplierRecord {
  id: string;
  name: string;
  company?: string | null;
  phone?: string | null;
  email?: string | null;
  taxNumber?: string | null;
  address?: string | null;
  currentPayable: string;
  notes?: string | null;
  createdAt: string;
}

export interface PurchaseOrderItemRecord {
  id: string;
  purchaseOrderId: string;
  productId: string;
  productName: string;
  orderedQty: string;
  receivedQty: string;
  unitCost: string;
  lineTotal: string;
}

export interface PurchaseOrderRecord {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  storeLocationId?: string | null;
  storeName: string;
  status: string;
  total: string;
  paidAmount: string;
  balanceDue: string;
  notes?: string | null;
  createdByName: string;
  createdAt: string;
  items: PurchaseOrderItemRecord[];
}
