"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { matchesCombo, useOptionalShortcutsContext } from "@/features/shortcuts/context/shortcuts-context";
import { fetchProductsAction } from "@/features/products/actions";
import { buildCartItemFromProduct, computePosTotals, POS_ACTIVE_DRAFT_STORAGE_KEY, usePosHandlers, type PosViewState } from "../handlers/use-pos-handlers";
import { applyCartSessionToState, buildPreviewOrder, createEmptyCartSession, syncActiveCartSessions } from "../utils/cart-utils";
import { PosCartPanel } from "./pos-cart-panel";
import { PosTopBar } from "./pos-top-bar";
import { formatLocalIsoTimestamp } from "@/lib/date-utils";
import { PosInvoicePanel } from "./pos-invoice-panel";
import { PosFinalizeDialog } from "./pos-finalize-dialog";
import { PosHeldOrdersDialog } from "./pos-held-orders-dialog";
import { PosReceiptDialog } from "./pos-receipt-dialog";
import { PosSearchDialog } from "./pos-search-dialog";
import { PosQuantityDialog } from "./pos-quantity-dialog";
import { PosDiscardDialog } from "./pos-discard-dialog";
import { AppTourOverlay, useAppTour } from "@/features/tour";
import type { CategoryItem, ProductItem } from "@/features/products/types";
import type { PosMetadataPayload, PosOrderRecord } from "../types";

export interface PosTerminalViewProps {
  initialProducts: ProductItem[];
  categories: CategoryItem[];
  metadata: PosMetadataPayload;
  initialHeldOrders: PosOrderRecord[];
}

export function PosTerminalView({ initialProducts, categories, metadata, initialHeldOrders }: PosTerminalViewProps) {
  const scannerRef = useRef<HTMLInputElement | null>(null);
  const lastSavedSnapshotRef = useRef<string>("");
  const shortcutsCtx = useOptionalShortcutsContext();
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const defaultStore = metadata.locations.find((l) => l.isDefault) || metadata.locations[0];

  const [state, setState] = useState<PosViewState>({
    storeLocationId: defaultStore?.id || "", barcodeQuery: "", catalogTab: "products",
    selectedCategoryId: categories[0]?.id || "", isSearchDialogOpen: false, quantityProduct: null,
    cart: [], discount: 0, payments: [], draftTitle: "", invoiceNotes: "",
    customer: null, heldOrders: initialHeldOrders, isHeldDialogOpen: false,
    isFinalizeDialogOpen: false, isDiscardDialogOpen: false, isAutoSaving: false, receiptOrder: null, autoPrintReceipt: false,
    cartSessions: [createEmptyCartSession("cart-1", "Cart 1")], activeCartId: "cart-1",
  });

  const refreshCatalog = async () => { const res = await fetchProductsAction(); if (res.success && res.data) setProducts(res.data); };

  const activeTax = metadata.defaultTaxRule || metadata.taxRules?.find((t) => t.isDefault) || null;
  const activeTaxRate = activeTax ? Number(activeTax.rate) || 0 : 0;
  const tour = useAppTour("pos");
  const { addProductToCart, handleScanSubmit, saveDraftSilent, submitOrder, discardCurrentInvoice } = usePosHandlers(state, setState, products, refreshCatalog, activeTaxRate);
  const { subtotal, taxTotal, grandTotal, taxLabel } = useMemo(() => computePosTotals(state.cart, state.discount, activeTax), [state.cart, state.discount, activeTax]);

  const currentSnapshot = useMemo(
    () => JSON.stringify({
      cart: state.cart.map((c) => [c.productId, c.quantity, c.unitType, c.unitPrice]),
      draftTitle: state.draftTitle, discount: state.discount, invoiceNotes: state.invoiceNotes, customerId: state.customerId,
    }),
    [state.cart, state.draftTitle, state.discount, state.invoiceNotes, state.customerId]
  );

  const loadDraftIntoState = React.useCallback((order: PosOrderRecord) => {
    const mapped = order.items.map((it) => {
      const prod = products.find((p) => p.id === it.productId);
      const avail = prod?.locations.find((l) => l.locationId === state.storeLocationId)?.quantity ?? 999;
      if (prod) return buildCartItemFromProduct(prod, Number(it.quantity), it.unitType as "PRIMARY" | "LOOSE", avail);
      return {
        productId: it.productId, sku: "", productName: it.productName, quantity: Number(it.quantity),
        unitType: (it.unitType as "PRIMARY" | "LOOSE") || "PRIMARY", primaryUnitSymbol: it.unitSymbol,
        allowLooseSale: false, primaryPrice: Number(it.unitPrice), loosePrice: Number(it.unitPrice),
        packConversionFactor: 1, unitPrice: Number(it.unitPrice), unitSymbol: it.unitSymbol, taxRate: 0, availablePrimaryStock: avail,
      };
    });
    if (typeof window !== "undefined") localStorage.setItem(POS_ACTIVE_DRAFT_STORAGE_KEY, order.id);
    lastSavedSnapshotRef.current = JSON.stringify({
      cart: mapped.map((c) => [c.productId, c.quantity, c.unitType, c.unitPrice]),
      draftTitle: order.draftTitle || "", discount: Number(order.discount) || 0, invoiceNotes: order.notes || "", customerId: order.customerId || undefined,
    });
    setState((p) => ({
      ...p, cart: mapped, discount: Number(order.discount) || 0, draftTitle: order.draftTitle || "",
      invoiceNotes: order.notes || "", activeOrderNumber: order.orderNumber, customerId: order.customerId || undefined,
      customer: order.customer || null, heldOrderId: order.id, isHeldDialogOpen: false,
    }));
  }, [products, state.storeLocationId]);

  useEffect(() => {
    const savedId = typeof window !== "undefined" ? localStorage.getItem(POS_ACTIVE_DRAFT_STORAGE_KEY) : null;
    const found = savedId ? initialHeldOrders.find((o) => o.id === savedId) : null;
    if (!found) return;
    const timer = setTimeout(() => loadDraftIntoState(found), 0);
    return () => clearTimeout(timer);
  }, [initialHeldOrders, loadDraftIntoState]);

  useEffect(() => {
    if (!state.cart.length && !state.heldOrderId && !state.draftTitle.trim()) return;
    if (currentSnapshot === lastSavedSnapshotRef.current) return;
    const timer = setTimeout(() => {
      lastSavedSnapshotRef.current = currentSnapshot;
      void saveDraftSilent();
    }, 2500);
    return () => clearTimeout(timer);
  }, [currentSnapshot, state.cart.length, state.heldOrderId, state.draftTitle, saveDraftSilent]);

  const searchHotkey = shortcutsCtx?.getShortcutKey("FOCUS_SEARCH") || "Ctrl+K";
  const barcodeHotkey = shortcutsCtx?.getShortcutKey("SEARCH_PRODUCT") || "Alt+S";
  const tabProdKey = shortcutsCtx?.getShortcutKey("POS_TAB_PRODUCTS") || "Alt+1";
  const tabCatKey = shortcutsCtx?.getShortcutKey("POS_TAB_CATEGORIES") || "Alt+2";
  const holdKey = shortcutsCtx?.getShortcutKey("POS_HOLD_ORDER") || "Alt+H";
  const saveKey = shortcutsCtx?.getShortcutKey("SAVE_AND_PRINT") || "Ctrl+S";

  const resetNewDraft = React.useCallback(() => {
    if (typeof window !== "undefined") localStorage.removeItem(POS_ACTIVE_DRAFT_STORAGE_KEY);
    lastSavedSnapshotRef.current = "";
    setState((p) => ({
      ...p, cart: [], payments: [], discount: 0, draftTitle: "", invoiceNotes: "",
      activeOrderNumber: undefined, customerId: undefined, customer: null, heldOrderId: undefined, lastSavedAt: undefined,
    }));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (matchesCombo(e, searchHotkey)) { e.preventDefault(); setState((p) => ({ ...p, isSearchDialogOpen: true })); }
      else if (matchesCombo(e, barcodeHotkey)) { e.preventDefault(); scannerRef.current?.focus(); }
      else if (matchesCombo(e, tabProdKey)) { e.preventDefault(); setState((p) => ({ ...p, catalogTab: "products" })); }
      else if (matchesCombo(e, tabCatKey)) { e.preventDefault(); setState((p) => ({ ...p, catalogTab: "categories" })); }
      else if (matchesCombo(e, holdKey)) { e.preventDefault(); void submitOrder("HOLD"); }
      else if (matchesCombo(e, saveKey)) { e.preventDefault(); if (state.cart.length > 0) setState((p) => ({ ...p, isFinalizeDialogOpen: true })); }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [searchHotkey, barcodeHotkey, tabProdKey, tabCatKey, holdKey, saveKey, submitOrder, state.cart.length]);

  const currencySymbol = metadata.store?.currencySymbol || "Rs";
  const handlePrintPreview = () => {
    const preview = buildPreviewOrder({ state, storeName: defaultStore?.name || metadata.store?.storeName || "Store", subtotal, taxTotal, grandTotal, createdAt: formatLocalIsoTimestamp() });
    setState((p) => ({ ...p, receiptOrder: preview, autoPrintReceipt: false }));
  };

  return (
    <div className="space-y-3">
      <PosTopBar
        storeName={metadata.store?.storeName || "POS Terminal"} activeOrderNumber={state.activeOrderNumber}
        isAutoSaving={state.isAutoSaving} lastSavedAt={state.lastSavedAt} heldCount={state.heldOrders.length}
        cartEmpty={state.cart.length === 0} canSaveDraft={state.cart.length > 0 || Boolean(state.draftTitle.trim())}
        onNewInvoice={resetNewDraft} onRequestDiscard={() => setState((p) => ({ ...p, isDiscardDialogOpen: true }))} onOpenHeld={() => setState((p) => ({ ...p, isHeldDialogOpen: true }))}
        onSaveDraft={() => void submitOrder("HOLD")} onPrintPreview={handlePrintPreview}
        onOpenFinalize={() => setState((p) => ({ ...p, isFinalizeDialogOpen: true }))} onStartTour={tour.startTour}
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        <div className="lg:col-span-7">
          <PosCartPanel
            scannerRef={scannerRef} categories={categories} storeLocationId={state.storeLocationId}
            barcodeQuery={state.barcodeQuery} catalogTab={state.catalogTab} selectedCategoryId={state.selectedCategoryId}
            products={products} currencySymbol={currencySymbol} searchHotkey={searchHotkey} barcodeHotkey={barcodeHotkey}
            onBarcodeChange={(q) => setState((p) => ({ ...p, barcodeQuery: q }))} onScanSubmit={handleScanSubmit}
            onOpenSearchPopup={() => setState((p) => ({ ...p, isSearchDialogOpen: true }))}
            onCatalogTabChange={(tab) => setState((p) => ({ ...p, catalogTab: tab }))}
            onSelectCategory={(catId) => setState((p) => ({ ...p, selectedCategoryId: catId }))}
            onPickProduct={(prod) => setState((p) => ({ ...p, quantityProduct: prod }))}
          />
        </div>
        <div className="lg:col-span-5">
          <PosInvoicePanel
            currencySymbol={currencySymbol} activeOrderNumber={state.activeOrderNumber} draftTitle={state.draftTitle}
            customer={state.customer} cart={state.cart} cartSessions={state.cartSessions} activeCartId={state.activeCartId}
            subtotal={subtotal} taxTotal={taxTotal} taxLabel={taxLabel} discount={state.discount} grandTotal={grandTotal}
            onSelectCartSession={(id) => setState((p) => applyCartSessionToState(p, syncActiveCartSessions(p), id))}
            onAddCartSession={() => setState((p) => { const s = syncActiveCartSessions(p); const nextId = `cart-${Date.now()}`; return applyCartSessionToState(p, [...s, createEmptyCartSession(nextId, `Cart ${s.length + 1}`)], nextId); })}
            onCloseCartSession={(id) => setState((p) => { const s = syncActiveCartSessions(p).filter((x) => x.id !== id); return s.length ? applyCartSessionToState(p, s, p.activeCartId === id ? s[0].id : p.activeCartId!) : p; })}
            onDraftTitleChange={(t) => setState((p) => ({ ...p, draftTitle: t }))}
            onQtyChange={(id, qty) => setState((p) => ({ ...p, cart: p.cart.map((c) => (c.productId === id ? { ...c, quantity: qty } : c)) }))}
            onPriceChange={(id, price) => setState((p) => ({ ...p, cart: p.cart.map((c) => (c.productId === id ? { ...c, unitPrice: price } : c)) }))}
            onToggleUnit={(id) => setState((p) => ({ ...p, cart: p.cart.map((c) => {
              if (c.productId !== id || !c.allowLooseSale) return c;
              const nextType = c.unitType === "PRIMARY" ? "LOOSE" : "PRIMARY";
              return { ...c, unitType: nextType, unitPrice: nextType === "LOOSE" ? c.loosePrice : c.primaryPrice, unitSymbol: nextType === "LOOSE" ? (c.looseUnitSymbol || "unit") : c.primaryUnitSymbol };
            }) }))}
            onRemoveItem={(id) => setState((p) => ({ ...p, cart: p.cart.filter((c) => c.productId !== id) }))}
            onDiscountChange={(d) => setState((p) => ({ ...p, discount: d }))}
          />
        </div>
      </div>

      <PosSearchDialog isOpen={state.isSearchDialogOpen} products={products} storeLocationId={state.storeLocationId} currencySymbol={currencySymbol}
        onClose={() => setState((p) => ({ ...p, isSearchDialogOpen: false }))} onSelectProduct={(prod) => setState((p) => ({ ...p, isSearchDialogOpen: false, quantityProduct: prod }))} />
      <PosQuantityDialog product={state.quantityProduct} currencySymbol={currencySymbol} availableStock={state.quantityProduct?.locations.find((l) => l.locationId === state.storeLocationId)?.quantity ?? 0}
        onClose={() => setState((p) => ({ ...p, quantityProduct: null }))} onConfirm={(prod, qty, unitType) => { addProductToCart(prod, qty, unitType); setState((p) => ({ ...p, quantityProduct: null })); }} />
      <PosFinalizeDialog isOpen={state.isFinalizeDialogOpen} currencySymbol={currencySymbol} grandTotal={grandTotal} taxTotal={taxTotal}
        orderNumber={state.activeOrderNumber} customerUniquenessRule={metadata.store?.customerUniquenessRule} paymentMethods={metadata.paymentMethods}
        denominations={metadata.denominations} initialCustomer={state.customer} initialNotes={state.invoiceNotes}
        hasBelowCostItem={state.cart.some((c) => (c.costPrice || 0) > 0 && c.unitPrice < (c.costPrice || 0))}
        onClose={() => setState((p) => ({ ...p, isFinalizeDialogOpen: false }))} onConfirm={async (status, payload) => { await submitOrder(status, payload); }} />
      <PosHeldOrdersDialog isOpen={state.isHeldDialogOpen} heldOrders={state.heldOrders} currencySymbol={currencySymbol} onClose={() => setState((p) => ({ ...p, isHeldDialogOpen: false }))} onResume={loadDraftIntoState} />
      <PosReceiptDialog order={state.receiptOrder} store={metadata.store} autoPrint={state.autoPrintReceipt} onClose={() => setState((p) => ({ ...p, receiptOrder: null, autoPrintReceipt: false }))} />
      <PosDiscardDialog isOpen={Boolean(state.isDiscardDialogOpen)} itemCount={state.cart.length} hasHeldDraft={Boolean(state.heldOrderId)} onClose={() => setState((p) => ({ ...p, isDiscardDialogOpen: false }))} onConfirm={() => { lastSavedSnapshotRef.current = ""; void discardCurrentInvoice(); }} />
      <AppTourOverlay isOpen={tour.isOpen} steps={tour.steps} stepIndex={tour.stepIndex} onNext={tour.nextStep} onPrev={tour.prevStep} onSkip={tour.skipTour} />
    </div>
  );
}
