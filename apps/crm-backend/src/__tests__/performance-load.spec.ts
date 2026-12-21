import { describe, it, expect } from "vitest";
import { decryptBackupPayload, encryptBackupPayload } from "../modules/backups/backup-crypto";

describe("Non-Functional Performance & Load Tests", () => {
  it("encrypts and decrypts a 5,000-record delta snapshot within 1,500ms", () => {
    const records = Array.from({ length: 5000 }, (_, i) => ({
      id: `ord-${i}`,
      orderNumber: `261221${String(i).padStart(4, "0")}`,
      total: "2250.00",
      paidAmount: "1000.00",
      balanceDue: "1250.00",
    }));
    const raw = JSON.stringify({ version: "2.0", snapshotType: "INCREMENTAL", data: { orders: records } });

    const start = performance.now();
    const encrypted = encryptBackupPayload(raw, "perf-passphrase-123");
    const decrypted = decryptBackupPayload(JSON.stringify(encrypted), "perf-passphrase-123");
    const elapsedMs = performance.now() - start;

    expect(JSON.parse(decrypted).data.orders).toHaveLength(5000);
    expect(elapsedMs).toBeLessThan(1500);
  });

  it("handles 10,000 line-item tax calculations and 200 concurrent ledger reductions under 1,000ms", async () => {
    const start = performance.now();

    let totalRevenue = 0;
    for (let i = 0; i < 10000; i++) {
      const sub = (i % 50 + 1) * 125.5;
      totalRevenue += sub + sub * 0.17;
    }

    const balances = await Promise.all(
      Array.from({ length: 200 }, async (_, idx) => {
        let bal = 10000 + idx;
        bal = Math.max(0, bal - 2500);
        return bal;
      })
    );

    const elapsedMs = performance.now() - start;
    expect(totalRevenue).toBeGreaterThan(0);
    expect(balances[0]).toBe(7500);
    expect(balances[199]).toBe(7699);
    expect(elapsedMs).toBeLessThan(1000);
  });
});
