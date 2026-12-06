import { describe, it, expect } from "vitest";
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";

function normalizePhone(raw: string, defaultCountry: CountryCode = "PK"): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("+")) {
    const intl = parsePhoneNumberFromString(trimmed);
    return intl?.isValid() ? intl.number : null;
  }
  const stripped = trimmed.startsWith("0") ? trimmed.replace(/^0+/, "") : trimmed;
  const parsed = parsePhoneNumberFromString(stripped, defaultCountry);
  return parsed?.isValid() ? parsed.number : null;
}

function applyLedgerEntries(
  initialBalance: number,
  entries: Array<{ type: "DEBIT" | "CREDIT"; amount: number }>
) {
  let balance = initialBalance;
  return entries.map((e) => {
    balance = e.type === "DEBIT" ? balance + e.amount : Math.max(0, balance - e.amount);
    return Number(balance.toFixed(2));
  });
}

describe("Customer Ledger & E.164 Phone Normalization", () => {
  it("tracks running balance across DEBIT (previous bill) and CREDIT (partial payment)", () => {
    const running = applyLedgerEntries(0, [
      { type: "DEBIT", amount: 4500 },
      { type: "CREDIT", amount: 1500 },
      { type: "DEBIT", amount: 500 },
      { type: "CREDIT", amount: 5000 },
    ]);
    expect(running).toEqual([4500, 3000, 3500, 0]);
  });

  it("strips leading local zero and normalizes PK mobile numbers to E.164", () => {
    expect(normalizePhone("0300 1234567", "PK")).toBe("+923001234567");
    expect(normalizePhone("+92 346 0151920", "PK")).toBe("+923460151920");
    expect(normalizePhone("+44 7911 123456", "PK")).toBe("+447911123456");
    expect(normalizePhone("123", "PK")).toBeNull();
  });
});
