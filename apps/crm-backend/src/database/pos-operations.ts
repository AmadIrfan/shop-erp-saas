import { and, eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import {
  orderItems, orderPayments, orders, productActivities,
  productLocationStock, products, storeSettings, taxRules,
} from "./schema";
import { generate10DigitInvoiceNumber } from "./pos-customer-operations";
import { syncInvoiceBalanceAndActivityTx } from "./pos-partial-ledger";

export interface PosOrderItemInput {
  productId: string; productName: string; quantity: number;
  unitType: "PRIMARY" | "LOOSE"; unitSymbol: string; unitPrice: number; taxRate?: number;
}

export interface PosOrderPaymentInput {
  paymentMethodCode: string;
  amount: number;
  reference?: string;
}

export interface CreatePosOrderInput {
  heldOrderId?: string;
  storeLocationId: string;
  customerId?: string;
  tradespersonId?: string;
  draftTitle?: string;
  status: "COMPLETED" | "PENDING_PAYMENT" | "HOLD";
  discount?: number;
  notes?: string;
  items: PosOrderItemInput[];
  payments: PosOrderPaymentInput[];
  performedBy: { id?: string; name: string; email?: string; role?: string };
}

export async function createPosOrder(input: CreatePosOrderInput) {
  await ensureDatabaseAndTablesExist();
  const isHold = input.status === "HOLD";
  if (!isHold && !input.items.length) throw new Error("Cart is empty");

  const [defaultTax] = await db.select().from(taxRules).where(and(eq(taxRules.isActive, true), eq(taxRules.isDefault, true))).limit(1);
  const isTaxInclusive = Boolean(defaultTax?.isInclusive);
  const defaultRate = defaultTax ? Number(defaultTax.rate) || 0 : 0;

  let subtotal = 0, taxTotal = 0;
  const computedItems = input.items.map((item) => {
    const qty = Math.max(0.001, Number(item.quantity) || 1);
    const lineSub = qty * Number(item.unitPrice);
    const rate = defaultRate > 0 ? defaultRate : (Number(item.taxRate) || 0);
    const taxAmt = isTaxInclusive ? lineSub - lineSub / (1 + rate / 100) : lineSub * (rate / 100);
    subtotal += lineSub; taxTotal += taxAmt;
    return { ...item, qty, taxAmt, lineTotal: isTaxInclusive ? lineSub : lineSub + taxAmt };
  });

  const discount = Math.max(0, Number(input.discount) || 0);
  const total = Math.max(0, (isTaxInclusive ? subtotal : subtotal + taxTotal) - discount);
  const tendered = input.payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const isPaid = input.status === "COMPLETED";
  const isPartial = !isHold && !isPaid && tendered > 0;
  const paidAmount = isHold ? 0 : isPaid ? total : Math.min(total, tendered);
  const balanceDue = isHold ? 0 : Math.max(0, total - paidAmount);
  const changeGiven = isPaid ? Math.max(0, tendered - total) : 0;

  if (isPaid && tendered + 0.01 < total) {
    throw new Error(`Insufficient payment: total is ${total.toFixed(2)}, tendered ${tendered.toFixed(2)}`);
  }
  if (isPartial && !input.customerId) {
    throw new Error("A customer profile is required when leaving a remaining balance on an invoice.");
  }

  const [storeRow] = await db.select().from(storeSettings).where(eq(storeSettings.isActive, true)).limit(1);
  const generatedNumber = input.heldOrderId ? null : await generate10DigitInvoiceNumber(storeRow?.invoiceNumberFormat);
  const existingHoldsCount = !input.heldOrderId && isHold ? (await db.select({ id: orders.id }).from(orders).where(eq(orders.status, "HOLD"))).length : 0;
  const resolvedDraftTitle = input.draftTitle?.trim() || (isHold ? `Untitled No. ${existingHoldsCount + 1}` : null);

  return await db.transaction(async (tx) => {
    const primaryMethod = isHold ? "HOLD" : input.payments.length > 1 ? "SPLIT" : input.payments[0]?.paymentMethodCode || "PAY_ON_DELIVERY";
    const paymentStatus = isPaid ? "PAID" : isPartial ? "PARTIALLY_PAID" : "UNPAID";
    const fulfillmentStatus = isHold ? "HOLD" : "TO_COLLECT";

    let savedOrder;
    if (input.heldOrderId) {
      await tx.delete(orderItems).where(eq(orderItems.orderId, input.heldOrderId));
      await tx.delete(orderPayments).where(eq(orderPayments.orderId, input.heldOrderId));
      const [updated] = await tx
        .update(orders)
        .set({
          storeLocationId: input.storeLocationId, customerId: input.customerId || null, tradespersonId: input.tradespersonId || null,
          draftTitle: resolvedDraftTitle, subtotal: subtotal.toFixed(2), tax: taxTotal.toFixed(2),
          discount: discount.toFixed(2), total: total.toFixed(2), paidAmount: paidAmount.toFixed(2),
          balanceDue: balanceDue.toFixed(2), amountTendered: tendered.toFixed(2),
          changeGiven: changeGiven.toFixed(2), status: input.status, paymentStatus, fulfillmentStatus,
          paymentMethod: primaryMethod, notes: input.notes || null, cashierName: input.performedBy.name, updatedAt: new Date(),
        })
        .where(eq(orders.id, input.heldOrderId))
        .returning();
      savedOrder = updated;
    } else {
      const [created] = await tx
        .insert(orders)
        .values({
          orderNumber: generatedNumber!, storeLocationId: input.storeLocationId, customerId: input.customerId || null, tradespersonId: input.tradespersonId || null,
          cashierId: input.performedBy.id || null, draftTitle: resolvedDraftTitle,
          cashierName: input.performedBy.name, subtotal: subtotal.toFixed(2), tax: taxTotal.toFixed(2),
          discount: discount.toFixed(2), total: total.toFixed(2), paidAmount: paidAmount.toFixed(2),
          balanceDue: balanceDue.toFixed(2), amountTendered: tendered.toFixed(2),
          changeGiven: changeGiven.toFixed(2), status: input.status, paymentStatus, fulfillmentStatus,
          paymentMethod: primaryMethod, notes: input.notes || null, createdAt: new Date(),
        })
        .returning();
      savedOrder = created;
    }

    if (computedItems.length > 0) {
      await tx.insert(orderItems).values(
        computedItems.map((ci) => ({
          orderId: savedOrder.id, productId: ci.productId, productName: ci.productName,
          quantity: ci.qty.toFixed(3), unitType: ci.unitType, unitSymbol: ci.unitSymbol,
          unitPrice: ci.unitPrice.toFixed(2), taxAmount: ci.taxAmt.toFixed(2), lineTotal: ci.lineTotal.toFixed(2),
        }))
      );
    }

    if (!isHold) {
      if ((isPaid || isPartial) && input.payments.length > 0) {
        await tx.insert(orderPayments).values(input.payments.map((p, idx) => ({
          orderId: savedOrder.id, customerId: input.customerId || null, installmentNumber: idx + 1, paymentMethodCode: p.paymentMethodCode,
          amount: Number(p.amount).toFixed(2), balanceAfter: balanceDue.toFixed(2), reference: p.reference || null,
          collectedByName: input.performedBy.name, notes: isPartial ? "Upfront partial payment" : "Paid in full at checkout",
        })));
      }
      if (!isPaid && input.customerId && balanceDue > 0) {
        await syncInvoiceBalanceAndActivityTx(tx, {
          customerId: input.customerId, orderId: savedOrder.id, orderNumber: savedOrder.orderNumber,
          transactionType: "DEBIT", amount: balanceDue, paymentMethod: primaryMethod,
          actionType: isPartial ? "PARTIAL_SALE" : "CREDIT_SALE",
          notes: isPartial ? `Invoice #${savedOrder.orderNumber} (Total ${total.toFixed(2)} • Paid ${paidAmount.toFixed(2)} • Due ${balanceDue.toFixed(2)})` : `Invoice #${savedOrder.orderNumber} (${total.toFixed(2)} due)`,
          source: "POS", performedBy: input.performedBy,
        });
      }

      for (const ci of computedItems) {
        const [prod] = await tx.select().from(products).where(eq(products.id, ci.productId));
        if (!prod) continue;
        const factor = ci.unitType === "LOOSE" && Number(prod.packConversionFactor) > 0 ? Number(prod.packConversionFactor) : 1;
        const deductUnits = Math.ceil(ci.qty / factor);
        const [locStock] = await tx.select().from(productLocationStock).where(and(eq(productLocationStock.productId, ci.productId), eq(productLocationStock.locationId, input.storeLocationId)));
        const available = locStock?.quantity ?? 0;
        if (available < deductUnits) throw new Error(`Insufficient stock for "${prod.name}": available ${available}, requested ${deductUnits}`);
        await tx.update(productLocationStock).set({ quantity: available - deductUnits, updatedAt: new Date() }).where(eq(productLocationStock.id, locStock.id));
        await tx.update(products).set({ stockQuantity: Math.max(0, prod.stockQuantity - deductUnits), updatedAt: new Date() }).where(eq(products.id, prod.id));
        await tx.insert(productActivities).values({
          productId: prod.id, actionType: "SALE", fieldName: "stockQuantity", oldValue: String(available), newValue: String(available - deductUnits),
          reason: `POS Sale ${savedOrder.orderNumber}`, notes: `Sold ${ci.qty} ${ci.unitSymbol} (${ci.unitType})`,
          performedById: input.performedBy.id, performedByName: input.performedBy.name, performedByRole: input.performedBy.role || "ADMIN", performedByEmail: input.performedBy.email, source: "POS",
        });
      }
    }

    return { ...savedOrder, items: computedItems, payments: input.payments };
  });
}
export async function voidPosOrder(orderId: string, reason: string, performedBy: { id?: string; name: string; email?: string }) {
  await ensureDatabaseAndTablesExist();
  return await db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, orderId));
    if (!order) throw new Error("Order not found");
    if (order.status === "VOID") throw new Error("Order is already voided");
    const wasCompleted = order.status === "COMPLETED";
    const [updated] = await tx.update(orders).set({ status: "VOID", updatedAt: new Date() }).where(eq(orders.id, orderId)).returning();
    if (wasCompleted && order.storeLocationId) {
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
      for (const item of items) {
        if (!item.productId) continue;
        const [prod] = await tx.select().from(products).where(eq(products.id, item.productId));
        if (!prod) continue;
        const factor = item.unitType === "LOOSE" && Number(prod.packConversionFactor) > 0 ? Number(prod.packConversionFactor) : 1;
        const restoreUnits = Math.ceil(Number(item.quantity) / factor);
        const [locStock] = await tx.select().from(productLocationStock).where(and(eq(productLocationStock.productId, prod.id), eq(productLocationStock.locationId, order.storeLocationId)));
        const prevQty = locStock?.quantity ?? 0;
        if (locStock) {
          await tx.update(productLocationStock).set({ quantity: prevQty + restoreUnits, updatedAt: new Date() }).where(eq(productLocationStock.id, locStock.id));
        }
        await tx.update(products).set({ stockQuantity: prod.stockQuantity + restoreUnits, updatedAt: new Date() }).where(eq(products.id, prod.id));
        await tx.insert(productActivities).values({
          productId: prod.id, actionType: "RETURN", fieldName: "stockQuantity",
          oldValue: String(prevQty), newValue: String(prevQty + restoreUnits),
          reason: reason || `Voided Order ${order.orderNumber}`,
          performedById: performedBy.id, performedByName: performedBy.name, performedByEmail: performedBy.email,
        });
      }
    }
    return updated;
  });
}
