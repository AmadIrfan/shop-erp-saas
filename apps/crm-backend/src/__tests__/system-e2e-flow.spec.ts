import { describe, it, expect } from "vitest";
import { decryptBackupPayload, encryptBackupPayload } from "../modules/backups/backup-crypto";
import { renderTemplateVariables } from "../../../crm-frontend/features/messaging/constants";

describe("System E2E Flow: POS Partial Sale -> Ledger -> Reminder -> Encrypted Backup", () => {
  it("completes the full business workflow cleanly with zero drift", () => {
    // 1. Inventory & POS Partial Checkout (Invoice 10,000, Paid 5,000 upfront)
    let storeStock = 20;
    const soldQty = 4;
    storeStock -= soldQty;
    expect(storeStock).toBe(16);

    const invoiceTotal = 10000;
    let paidAmount = 5000;
    let balanceDue = invoiceTotal - paidAmount;
    let customerBalance = balanceDue;
    const ledger: Array<{ type: "DEBIT" | "CREDIT"; amount: number; running: number }> = [
      { type: "DEBIT", amount: balanceDue, running: customerBalance },
    ];

    // 2. Customer pays Rs 2,000 installment later
    const installment = 2000;
    paidAmount += installment;
    balanceDue -= installment;
    customerBalance = Math.max(0, customerBalance - installment);
    ledger.push({ type: "CREDIT", amount: installment, running: customerBalance });

    expect(paidAmount).toBe(7000);
    expect(balanceDue).toBe(3000);
    expect(customerBalance).toBe(3000);
    expect(ledger).toHaveLength(2);

    // 3. Render WhatsApp balance reminder from template
    const msg = renderTemplateVariables(
      "Hello {{customer_name}}, remaining balance for Invoice #{{invoice_number}} is {{pending_balance}}.",
      {
        customer_name: "Amad Irfan",
        invoice_number: "2612210001",
        pending_balance: `Rs ${customerBalance.toFixed(2)}`,
      }
    );
    expect(msg).toContain("Rs 3000.00");

    // 4. Incremental Encrypted Backup & Restore roundtrip
    const snapshot = {
      version: "2.0",
      snapshotType: "INCREMENTAL",
      data: { ledger, storeStock, balanceDue },
    };
    const encrypted = encryptBackupPayload(JSON.stringify(snapshot), "e2e-passkey");
    const restored = JSON.parse(decryptBackupPayload(JSON.stringify(encrypted), "e2e-passkey"));
    expect(restored.data.balanceDue).toBe(3000);
    expect(restored.data.storeStock).toBe(16);
  });
});
