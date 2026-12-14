import { describe, it, expect } from "vitest";

function computePosTotals(params: {
  items: Array<{ qty: number; unitPrice: number; taxRate: number; isTaxInclusive?: boolean }>;
  discount: number;
  payments: Array<{ amount: number }>;
}) {
  let subtotal = 0;
  let taxTotal = 0;
  for (const item of params.items) {
    const lineGross = item.qty * item.unitPrice;
    if (item.isTaxInclusive) {
      const base = lineGross / (1 + item.taxRate / 100);
      subtotal += base;
      taxTotal += lineGross - base;
    } else {
      subtotal += lineGross;
      taxTotal += lineGross * (item.taxRate / 100);
    }
  }
  const discount = Math.min(Math.max(0, params.discount), subtotal + taxTotal);
  const total = Math.max(0, subtotal + taxTotal - discount);
  const tendered = params.payments.reduce((s, p) => s + p.amount, 0);
  const changeGiven = Math.max(0, tendered - total);
  return {
    subtotal: Number(subtotal.toFixed(2)),
    taxTotal: Number(taxTotal.toFixed(2)),
    total: Number(total.toFixed(2)),
    tendered: Number(tendered.toFixed(2)),
    changeGiven: Number(changeGiven.toFixed(2)),
  };
}

function computeLooseStockDeduction(qty: number, unitType: "PRIMARY" | "LOOSE", packFactor: number) {
  const factor = unitType === "LOOSE" && packFactor > 0 ? packFactor : 1;
  return Math.ceil(qty / factor);
}

describe("POS Checkout & Inventory Calculations", () => {
  it("computes exclusive tax, discount, and change for split payments", () => {
    const res = computePosTotals({
      items: [
        { qty: 2, unitPrice: 500, taxRate: 10 },
        { qty: 1, unitPrice: 200, taxRate: 0 },
      ],
      discount: 50,
      payments: [{ amount: 1000 }, { amount: 300 }],
    });
    expect(res.subtotal).toBe(1200);
    expect(res.taxTotal).toBe(100);
    expect(res.total).toBe(1250);
    expect(res.changeGiven).toBe(50);
  });

  it("extracts tax correctly for tax-inclusive pricing", () => {
    const res = computePosTotals({
      items: [{ qty: 1, unitPrice: 117, taxRate: 17, isTaxInclusive: true }],
      discount: 0,
      payments: [{ amount: 117 }],
    });
    expect(res.subtotal).toBe(100);
    expect(res.taxTotal).toBe(17);
    expect(res.total).toBe(117);
  });

  it("calculates whole-pack inventory deduction for loose sales", () => {
    expect(computeLooseStockDeduction(5, "PRIMARY", 20)).toBe(5);
    expect(computeLooseStockDeduction(5, "LOOSE", 20)).toBe(1);
    expect(computeLooseStockDeduction(25, "LOOSE", 20)).toBe(2);
  });

  it("tracks partial invoice payments and customer remaining balance across installments", () => {
    const invoiceTotal = 10000;
    const upfrontPaid = 5000;
    let paidAmount = upfrontPaid;
    let balanceDue = invoiceTotal - paidAmount;
    let customerBalance = balanceDue; // 5000 added to customer's total remaining balance
    let paymentStatus = balanceDue <= 0.01 ? "PAID" : "PARTIALLY_PAID";

    expect(balanceDue).toBe(5000);
    expect(customerBalance).toBe(5000);
    expect(paymentStatus).toBe("PARTIALLY_PAID");

    // Customer later pays Rs 2,000 installment
    const installment1 = 2000;
    paidAmount += installment1;
    balanceDue = Math.max(0, invoiceTotal - paidAmount);
    customerBalance = Math.max(0, customerBalance - installment1);
    expect(paidAmount).toBe(7000);
    expect(balanceDue).toBe(3000);
    expect(customerBalance).toBe(3000);

    // Customer pays remaining Rs 3,000
    const installment2 = 3000;
    paidAmount += installment2;
    balanceDue = Math.max(0, invoiceTotal - paidAmount);
    customerBalance = Math.max(0, customerBalance - installment2);
    paymentStatus = balanceDue <= 0.01 ? "PAID" : "PARTIALLY_PAID";
    expect(paidAmount).toBe(10000);
    expect(balanceDue).toBe(0);
    expect(customerBalance).toBe(0);
    expect(paymentStatus).toBe("PAID");
  });
});
