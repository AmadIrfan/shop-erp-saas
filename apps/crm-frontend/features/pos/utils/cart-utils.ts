import type { ProductItem } from "@/features/products/types";
import type { PosCartItem, PosCustomerRecord, PosOrderRecord, PosPaymentEntry, PosTaxRule } from "../types";

export const POS_ACTIVE_DRAFT_STORAGE_KEY = "pos_active_draft_id";

export interface PosCartSession {
  id: string;
  label: string;
  cart: PosCartItem[];
  discount: number;
  payments: PosPaymentEntry[];
  draftTitle: string;
  invoiceNotes: string;
  activeOrderNumber?: string;
  customerId?: string;
  customer: PosCustomerRecord | null;
  heldOrderId?: string;
  lastSavedAt?: string;
}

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
  cartSessions?: PosCartSession[];
  activeCartId?: string;
}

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

export function createEmptyCartSession(id: string, label: string): PosCartSession {
  return { id, label, cart: [], discount: 0, payments: [], draftTitle: "", invoiceNotes: "", customer: null };
}

export function syncActiveCartSessions(prev: PosViewState): PosCartSession[] {
  const sessions = prev.cartSessions || [createEmptyCartSession("cart-1", "Cart 1")];
  const activeId = prev.activeCartId || sessions[0].id;
  return sessions.map((s) => (s.id === activeId ? {
    ...s, cart: prev.cart, discount: prev.discount, payments: prev.payments, draftTitle: prev.draftTitle,
    invoiceNotes: prev.invoiceNotes, activeOrderNumber: prev.activeOrderNumber, customerId: prev.customerId,
    customer: prev.customer, heldOrderId: prev.heldOrderId, lastSavedAt: prev.lastSavedAt,
  } : s));
}

export function applyCartSessionToState(prev: PosViewState, sessions: PosCartSession[], targetId: string): PosViewState {
  const t = sessions.find((s) => s.id === targetId) || sessions[0];
  return {
    ...prev, cartSessions: sessions, activeCartId: t.id, cart: t.cart, discount: t.discount, payments: t.payments,
    draftTitle: t.draftTitle, invoiceNotes: t.invoiceNotes, activeOrderNumber: t.activeOrderNumber,
    customerId: t.customerId, customer: t.customer, heldOrderId: t.heldOrderId, lastSavedAt: t.lastSavedAt,
  };
}

export function buildCartItemFromProduct(
  prod: ProductItem, qtyToAdd: number, unitType: "PRIMARY" | "LOOSE", available: number
): PosCartItem {
  const primaryPrice = Number(prod.price) || 0;
  const factor = Number(prod.packConversionFactor) || 1;
  const loosePrice = Number(prod.loosePrice) || (factor > 0 ? primaryPrice / factor : primaryPrice);
  const primarySym = prod.primaryUnit?.symbol || prod.unit || "pcs";
  const looseSym = prod.secondaryUnit?.symbol || "unit";
  const unitPrice = unitType === "LOOSE" ? loosePrice : primaryPrice;
  return {
    productId: prod.id, sku: prod.sku, productName: prod.name, quantity: qtyToAdd, unitType,
    primaryUnitSymbol: primarySym, looseUnitSymbol: looseSym, allowLooseSale: Boolean(prod.allowLooseSale),
    primaryPrice, loosePrice, packConversionFactor: factor, unitPrice, originalPrice: unitPrice,
    costPrice: Number(prod.costPrice) || 0, discountPercent: 0,
    unitSymbol: unitType === "LOOSE" ? looseSym : primarySym, taxRate: Number(prod.taxRate) || 0, availablePrimaryStock: available,
  };
}

export function buildPreviewOrder(params: {
  state: PosViewState; storeName: string; subtotal: number; taxTotal: number; grandTotal: number; createdAt: string;
}): PosOrderRecord {
  const { state, storeName, subtotal, taxTotal, grandTotal, createdAt } = params;
  return {
    id: state.heldOrderId || "preview", orderNumber: state.activeOrderNumber || "DRAFT-PREVIEW", storeName,
    subtotal: subtotal.toFixed(2), tax: taxTotal.toFixed(2), discount: state.discount.toFixed(2), total: grandTotal.toFixed(2),
    amountTendered: "0.00", changeGiven: "0.00", status: "HOLD", paymentMethod: "DRAFT",
    draftTitle: state.draftTitle, customer: state.customer, notes: state.invoiceNotes, createdAt,
    items: state.cart.map((c) => ({ productId: c.productId, productName: c.productName, quantity: c.quantity, unitType: c.unitType, unitSymbol: c.unitSymbol, unitPrice: c.unitPrice, lineTotal: c.quantity * c.unitPrice })),
    payments: [],
  };
}
