import { and, eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import {
  customerLedger,
  customers,
  orderItems,
  orderPayments,
  orders,
  productActivities,
  productLocationStock,
  products,
  storeSettings,
} from "./schema";
import { generate10DigitInvoiceNumber } from "./pos-customer-operations";

export interface PosOrderItemInput {
  productId: string;
  productName: string;
  quantity: number;
  unitType: "PRIMARY" | "LOOSE";
  unitSymbol: string;
  unitPrice: number;
  taxRate?: number;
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
  draftTitle?: string;
  status: "COMPLETED" | "PENDING_PAYMENT" | "HOLD";
  discount?: number;
  notes?: string;
  items: PosOrderItemInput[];
  payments: PosOrderPaymentInput[];
  performedBy: { id?: string; name: string; email?: string };
}

export async function createPosOrder(input: CreatePosOrderInput) {
  await ensureDatabaseAndTablesExist();
  const isHold = input.status === "HOLD";
  if (!isHold && !input.items.length) throw new Error("Cart is empty");

  let subtotal = 0;
  let taxTotal = 0;
  const computedItems = input.items.map((item) => {
    const qty = Math.max(0.001, Number(item.quantity) || 1);
    const lineSub = qty * Number(item.unitPrice);
    const taxAmt = lineSub * ((Number(item.taxRate) || 0) / 100);
    subtotal += lineSub;
    taxTotal += taxAmt;
    return { ...item, qty, taxAmt, lineTotal: lineSub + taxAmt };
  });

  const discount = Math.max(0, Number(input.discount) || 0);
  const total = Math.max(0, subtotal + taxTotal - discount);
  const tendered = input.payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const isPaid = input.status === "COMPLETED";
  const changeGiven = isPaid ? Math.max(0, tendered - total) : 0;

  if (isPaid && tendered + 0.01 < total) {
    throw new Error(`Insufficient payment: total is ${total.toFixed(2)}, tendered ${tendered.toFixed(2)}`);
  }

  const [storeRow] = await db.select().from(storeSettings).where(eq(storeSettings.isActive, true)).limit(1);
  const generatedNumber = input.heldOrderId ? null : await generate10DigitInvoiceNumber(storeRow?.invoiceNumberFormat);
  const existingHoldsCount = !input.heldOrderId && isHold ? (await db.select({ id: orders.id }).from(orders).where(eq(orders.status, "HOLD"))).length : 0;
  const resolvedDraftTitle = input.draftTitle?.trim() || (isHold ? `Untitled No. ${existingHoldsCount + 1}` : null);

  return await db.transaction(async (tx) => {
    const primaryMethod = !isPaid ? (isHold ? "HOLD" : "PAY_ON_DELIVERY") : input.payments.length > 1 ? "SPLIT" : input.payments[0]?.paymentMethodCode || "CASH";
    const paymentStatus = isPaid ? "PAID" : "UNPAID";
    const fulfillmentStatus = isHold ? "HOLD" : "TO_COLLECT";

    let savedOrder;
    if (input.heldOrderId) {
      await tx.delete(orderItems).where(eq(orderItems.orderId, input.heldOrderId));
      await tx.delete(orderPayments).where(eq(orderPayments.orderId, input.heldOrderId));
      const [updated] = await tx
        .update(orders)
        .set({
          storeLocationId: input.storeLocationId, customerId: input.customerId || null,
          draftTitle: resolvedDraftTitle, subtotal: subtotal.toFixed(2), tax: taxTotal.toFixed(2),
          discount: discount.toFixed(2), total: total.toFixed(2), amountTendered: tendered.toFixed(2),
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
          orderNumber: generatedNumber!, storeLocationId: input.storeLocationId, customerId: input.customerId || null,
          cashierId: input.performedBy.id || null, draftTitle: resolvedDraftTitle,
          cashierName: input.performedBy.name, subtotal: subtotal.toFixed(2), tax: taxTotal.toFixed(2),
          discount: discount.toFixed(2), total: total.toFixed(2), amountTendered: tendered.toFixed(2),
          changeGiven: changeGiven.toFixed(2), status: input.status, paymentStatus, fulfillmentStatus,
          paymentMethod: primaryMethod, notes: input.notes || null,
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
      if (isPaid && input.payments.length > 0) {
        await tx.insert(orderPayments).values(input.payments.map((p) => ({ orderId: savedOrder.id, paymentMethodCode: p.paymentMethodCode, amount: Number(p.amount).toFixed(2), reference: p.reference || null })));
      } else if (!isPaid && input.customerId) {
        const [cust] = await tx.select().from(customers).where(eq(customers.id, input.customerId)).limit(1);
        if (cust) {
          const nextBal = (Number(cust.currentBalance) || 0) + total;
          await tx.update(customers).set({ currentBalance: nextBal.toFixed(2), allowCredit: true, updatedAt: new Date() }).where(eq(customers.id, cust.id));
          await tx.insert(customerLedger).values({ customerId: cust.id, orderId: savedOrder.id, transactionType: "DEBIT", amount: total.toFixed(2), runningBalance: nextBal.toFixed(2), paymentMethod: primaryMethod, notes: `Invoice ${savedOrder.orderNumber}` });
        }
      }

      for (const ci of computedItems) {
        const [prod] = await tx.select().from(products).where(eq(products.id, ci.productId));
        if (!prod) continue;
        const factor = ci.unitType === "LOOSE" && Number(prod.packConversionFactor) > 0 ? Number(prod.packConversionFactor) : 1;
        const deductUnits = Math.ceil(ci.qty / factor);

        const [locStock] = await tx
          .select()
          .from(productLocationStock)
          .where(and(eq(productLocationStock.productId, ci.productId), eq(productLocationStock.locationId, input.storeLocationId)));

        const available = locStock?.quantity ?? 0;
        if (available < deductUnits) {
          throw new Error(`Insufficient stock for "${prod.name}": available ${available}, requested ${deductUnits}`);
        }

        await tx.update(productLocationStock).set({ quantity: available - deductUnits, updatedAt: new Date() }).where(eq(productLocationStock.id, locStock.id));
        await tx.update(products).set({ stockQuantity: Math.max(0, prod.stockQuantity - deductUnits), updatedAt: new Date() }).where(eq(products.id, prod.id));

        await tx.insert(productActivities).values({
          productId: prod.id, actionType: "SALE", fieldName: "stockQuantity",
          oldValue: String(available), newValue: String(available - deductUnits),
          reason: `POS Sale ${savedOrder.orderNumber}`,
          notes: `Sold ${ci.qty} ${ci.unitSymbol} (${ci.unitType})`,
          performedById: input.performedBy.id, performedByName: input.performedBy.name, performedByEmail: input.performedBy.email,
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
