"use client";

import { useCallback } from "react";
import { apiClient } from "@/lib/api-client";
import { showToast } from "@/lib/toast";
import { createPosOrderAction, fetchOrdersAction, voidPosOrderAction } from "../actions";
import { savePosDraftSilentAction } from "../actions/customer-actions";
import { buildCartItemFromProduct, computePosTotals, POS_ACTIVE_DRAFT_STORAGE_KEY, type PosViewState } from "../utils/cart-utils";
import type { ProductItem } from "@/features/products/types";
import type { PosCustomerRecord, PosPaymentEntry } from "../types";

export { buildCartItemFromProduct, computePosTotals, POS_ACTIVE_DRAFT_STORAGE_KEY, type PosViewState };

export function usePosHandlers(
  state: PosViewState,
  setState: React.Dispatch<React.SetStateAction<PosViewState>>,
  products: ProductItem[],
  onOrderSaved: () => Promise<void>,
  defaultTaxRate = 0
) {
  const getStoreStock = useCallback(
    (prod: ProductItem) => prod.locations.find((l) => l.locationId === state.storeLocationId)?.quantity ?? 0,
    [state.storeLocationId]
  );

  const addProductToCart = useCallback(
    (prod: ProductItem, qtyToAdd = 1, unitType: "PRIMARY" | "LOOSE" = "PRIMARY") => {
      const safeQty = Math.max(0.01, qtyToAdd);
      const available = getStoreStock(prod);
      if (available <= 0) {
        showToast.error(`"${prod.name}" is out of stock in the active store.`);
        return;
      }
      setState((prev) => {
        const item = buildCartItemFromProduct(prod, safeQty, unitType, available);
        const existing = prev.cart.find((c) => c.productId === prod.id);
        if (existing) {
          if (unitType === "PRIMARY" && existing.quantity + safeQty > available) {
            showToast.error(`Only ${available} ${item.primaryUnitSymbol} available.`);
            return prev;
          }
          return {
            ...prev,
            barcodeQuery: "",
            cart: prev.cart.map((c) =>
              c.productId === prod.id
                ? { ...c, quantity: c.quantity + safeQty, unitType, unitPrice: item.unitPrice, unitSymbol: item.unitSymbol }
                : c
            ),
          };
        }
        if (unitType === "PRIMARY" && safeQty > available) {
          showToast.error(`Only ${available} ${item.primaryUnitSymbol} available.`);
          return prev;
        }
        return { ...prev, barcodeQuery: "", cart: [...prev.cart, item] };
      });
    },
    [getStoreStock, setState]
  );

  const handleScanSubmit = useCallback(() => {
    const q = state.barcodeQuery.trim().toLowerCase();
    if (!q) return;
    const exact = products.find((p) => (p.barcode && p.barcode.toLowerCase() === q) || p.sku.toLowerCase() === q);
    if (exact) { addProductToCart(exact, 1, "PRIMARY"); return; }
    showToast.error(`No product found for barcode/SKU "${state.barcodeQuery}"`);
  }, [state.barcodeQuery, products, addProductToCart]);

  const saveDraftSilent = useCallback(async () => {
    if (!state.storeLocationId) return;
    if (!state.cart.length && !state.heldOrderId && !state.draftTitle.trim()) return;
    setState((p) => ({ ...p, isAutoSaving: true }));
    const res = await savePosDraftSilentAction({
      heldOrderId: state.heldOrderId, storeLocationId: state.storeLocationId,
      customerId: state.customerId, draftTitle: state.draftTitle || undefined,
      discount: state.discount, notes: state.invoiceNotes || undefined,
      items: state.cart.map((c) => ({
        productId: c.productId, productName: c.productName, quantity: c.quantity,
        unitType: c.unitType, unitSymbol: c.unitSymbol, unitPrice: c.unitPrice,
        taxRate: defaultTaxRate > 0 ? defaultTaxRate : c.taxRate,
      })),
    });
    if (res.success && res.data) {
      const saved = res.data;
      if (typeof window !== "undefined") localStorage.setItem(POS_ACTIVE_DRAFT_STORAGE_KEY, saved.id);
      setState((p) => {
        const exists = p.heldOrders.some((o) => o.id === saved.id);
        const nextHeld = exists
          ? p.heldOrders.map((o) => (o.id === saved.id ? saved : o))
          : [saved, ...p.heldOrders];
        return {
          ...p, isAutoSaving: false, heldOrderId: saved.id, activeOrderNumber: saved.orderNumber,
          draftTitle: p.draftTitle || saved.draftTitle || "", heldOrders: nextHeld,
          lastSavedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
      });
    } else {
      setState((p) => ({ ...p, isAutoSaving: false }));
    }
  }, [state.storeLocationId, state.cart, state.heldOrderId, state.draftTitle, state.customerId, state.discount, state.invoiceNotes, defaultTaxRate, setState]);

  const submitOrder = useCallback(
    async (
      status: "COMPLETED" | "PENDING_PAYMENT" | "HOLD",
      overrides?: { payments?: PosPaymentEntry[]; customerId?: string; tradespersonId?: string; customer?: PosCustomerRecord | null; notes?: string; autoPrint?: boolean }
    ) => {
      if (status !== "HOLD" && !state.cart.length) { showToast.error("Add at least one item to the invoice."); return; }
      if (!state.storeLocationId) { showToast.error("No active store configured."); return; }
      const msg = status === "HOLD"
        ? { loading: "Saving draft...", ok: "Invoice draft saved" }
        : status === "PENDING_PAYMENT"
          ? { loading: "Sending order to collector...", ok: "Sent to collection queue (Pay on Delivery)" }
          : { loading: "Finalizing invoice...", ok: "Invoice saved & sent to collection queue" };

      const paymentsToSend = overrides?.payments ?? state.payments;
      const res = await apiClient.execute(
        () => createPosOrderAction({
          heldOrderId: state.heldOrderId, storeLocationId: state.storeLocationId,
          customerId: overrides?.customerId ?? state.customerId, tradespersonId: overrides?.tradespersonId, draftTitle: state.draftTitle || undefined,
          status, discount: state.discount, notes: (overrides?.notes ?? state.invoiceNotes) || undefined,
          items: state.cart.map((c) => ({
            productId: c.productId, productName: c.productName, quantity: c.quantity,
            unitType: c.unitType, unitSymbol: c.unitSymbol, unitPrice: c.unitPrice,
            taxRate: defaultTaxRate > 0 ? defaultTaxRate : c.taxRate,
          })),
          payments: paymentsToSend.map((p) => ({ paymentMethodCode: p.paymentMethodCode, amount: p.amount, reference: p.reference })),
        }),
        { loadingMessage: msg.loading, successMessage: msg.ok }
      );
      if (res.success && res.data) {
        const heldRes = await fetchOrdersAction("HOLD");
        if (typeof window !== "undefined") {
          if (status === "HOLD") localStorage.setItem(POS_ACTIVE_DRAFT_STORAGE_KEY, res.data.id);
          else localStorage.removeItem(POS_ACTIVE_DRAFT_STORAGE_KEY);
        }
        setState((prev) => ({
          ...prev, cart: status === "HOLD" ? prev.cart : [], discount: status === "HOLD" ? prev.discount : 0,
          payments: status === "HOLD" ? prev.payments : [],
          draftTitle: status === "HOLD" ? (prev.draftTitle || res.data!.draftTitle || "") : "",
          invoiceNotes: status === "HOLD" ? prev.invoiceNotes : "",
          activeOrderNumber: status === "HOLD" ? res.data!.orderNumber : undefined,
          customerId: status === "HOLD" ? prev.customerId : undefined, customer: status === "HOLD" ? prev.customer : null,
          heldOrderId: status === "HOLD" ? res.data!.id : undefined,
          heldOrders: heldRes.success && heldRes.data ? heldRes.data : prev.heldOrders,
          isFinalizeDialogOpen: false, autoPrintReceipt: Boolean(overrides?.autoPrint),
          receiptOrder: status === "HOLD" ? null : { ...res.data!, customer: overrides?.customer ?? prev.customer ?? res.data!.customer },
        }));
        await onOrderSaved();
      }
    },
    [state, defaultTaxRate, setState, onOrderSaved]
  );

  const discardCurrentInvoice = useCallback(async () => {
    const heldId = state.heldOrderId;
    if (heldId) {
      const res = await apiClient.execute(() => voidPosOrderAction(heldId, "Discarded from POS"), {
        loadingMessage: "Discarding invoice draft...", successMessage: "Invoice discarded",
      });
      if (!res.success) return;
    } else {
      showToast.info("Invoice cleared");
    }
    if (typeof window !== "undefined") localStorage.removeItem(POS_ACTIVE_DRAFT_STORAGE_KEY);
    setState((prev) => ({
      ...prev, cart: [], discount: 0, payments: [], draftTitle: "", invoiceNotes: "",
      activeOrderNumber: undefined, customerId: undefined, customer: null, heldOrderId: undefined,
      lastSavedAt: undefined, isDiscardDialogOpen: false,
      heldOrders: heldId ? prev.heldOrders.filter((o) => o.id !== heldId) : prev.heldOrders,
    }));
  }, [state.heldOrderId, setState]);

  return { addProductToCart, handleScanSubmit, saveDraftSilent, submitOrder, discardCurrentInvoice };
}
