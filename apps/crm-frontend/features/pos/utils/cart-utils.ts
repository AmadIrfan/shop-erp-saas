import type { ProductItem } from "@/features/products/types";
import type { PosCartItem, PosCustomerRecord, PosOrderRecord, PosPaymentEntry } from "../types";

export const POS_ACTIVE_DRAFT_STORAGE_KEY = "pos_active_draft_id";

export interface PosViewState {
  storeLocationId: string;
  barcodeQuery: string;
  catalogTab: "products" | "categories";
  selectedCategoryId: string;
  isSearchDialogOpen: boolean;
  quantityProduct: ProductItem | null;
  cart: PosCartItem[];
  discount: number;
  payments: PosPaymentEntry[];
  draftTitle: string;
  invoiceNotes: string;
  activeOrderNumber?: string;
  customerId?: string;
  customer: PosCustomerRecord | null;
  heldOrderId?: string;
  heldOrders: PosOrderRecord[];
  isHeldDialogOpen: boolean;
  isFinalizeDialogOpen: boolean;
  isAutoSaving: boolean;
  lastSavedAt?: string;
  receiptOrder: PosOrderRecord | null;
  autoPrintReceipt: boolean;
}

export function buildCartItemFromProduct(
  prod: ProductItem,
  qtyToAdd: number,
  unitType: "PRIMARY" | "LOOSE",
  available: number
): PosCartItem {
  const primaryPrice = Number(prod.price) || 0;
  const factor = Number(prod.packConversionFactor) || 1;
  const loosePrice = Number(prod.loosePrice) || (factor > 0 ? primaryPrice / factor : primaryPrice);
  const primarySym = prod.primaryUnit?.symbol || prod.unit || "pcs";
  const looseSym = prod.secondaryUnit?.symbol || "unit";
  return {
    productId: prod.id,
    sku: prod.sku,
    productName: prod.name,
    quantity: Math.max(0.01, qtyToAdd),
    unitType,
    primaryUnitSymbol: primarySym,
    looseUnitSymbol: looseSym,
    allowLooseSale: Boolean(prod.allowLooseSale),
    primaryPrice,
    loosePrice,
    packConversionFactor: factor,
    unitPrice: unitType === "LOOSE" ? loosePrice : primaryPrice,
    unitSymbol: unitType === "LOOSE" ? looseSym : primarySym,
    taxRate: Number(prod.taxRate) || 0,
    availablePrimaryStock: available,
  };
}
