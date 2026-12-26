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

export interface SupplierLedgerEntry {
  id: string;
  supplierId: string;
  purchaseOrderId?: string | null;
  poNumber?: string | null;
  transactionType: string;
  amount: string;
  runningPayable: string;
  paymentMethod?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface SupplierDetailPayload {
  supplier: SupplierRecord;
  purchaseOrders: PurchaseOrderRecord[];
  ledger: SupplierLedgerEntry[];
}

export interface SupplierFormValues {
  name: string;
  company: string;
  phone: string;
  email: string;
  taxNumber: string;
  address: string;
  notes: string;
}

export interface SuppliersViewState {
  suppliers: SupplierRecord[];
  search: string;
  isFormOpen: boolean;
  editing: SupplierRecord | null;
  payTarget: SupplierRecord | null;
  disableTarget: SupplierRecord | null;
}

export type PoStatusFilter = "ALL" | "ORDERED" | "PARTIAL_RECEIVED" | "RECEIVED" | "CANCELLED";

export interface PoDraftItem {
  productId: string;
  productName: string;
  orderedQty: number;
  unitCost: number;
}

export interface PurchasesViewState {
  orders: PurchaseOrderRecord[];
  search: string;
  statusFilter: PoStatusFilter;
  supplierFilter: string;
  isCreateOpen: boolean;
  detailOrder: PurchaseOrderRecord | null;
  receiveTarget: PurchaseOrderRecord | null;
  printOrder: PurchaseOrderRecord | null;
  cancelTarget: PurchaseOrderRecord | null;
}
