import type { ProductItem } from "@/features/products/types";
import type { PosCartItem, PosCustomerRecord, PosOrderRecord, PosPaymentEntry, PosTaxRule } from "../types";

export function computePosTotals(cart: PosCartItem[], discount: number, activeTax?: PosTaxRule | null) {
  const rate = activeTax ? Number(activeTax.rate) || 0 : 0;
  const inclusive = Boolean(activeTax?.isInclusive);
  const subtotal = cart.reduce((s, c) => s + c.quantity * c.unitPrice, 0);
  const taxTotal = cart.reduce((s, c) => {
    const gross = c.quantity * c.unitPrice;
    const r = rate > 0 ? rate : c.taxRate;
    return s + (inclusive ? gross - gross / (1 + r / 100) : gross * (r / 100));
  }, 0);
  const grandTotal = Math.max(0, (inclusive ? subtotal : subtotal + taxTotal) - discount);
  const taxLabel = rate > 0 ? `Tax (${rate}%${inclusive ? " incl." : ""})` : "Tax";
  return { subtotal, taxTotal, grandTotal, taxLabel };
}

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
  isDiscardDialogOpen?: boolean;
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
