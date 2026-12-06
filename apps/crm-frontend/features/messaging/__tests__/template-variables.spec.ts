import { describe, it, expect } from "vitest";
import { renderTemplateVariables } from "../constants";

describe("Message Template Variable Substitution", () => {
  it("substitutes all known customer, invoice, and store tokens", () => {
    const tpl = "Hello {{customer_name}}, Invoice #{{invoice_number}} total {{total_amount}} ({{payment_status}}) at {{store_name}}. Due: {{pending_balance}}.";
    const rendered = renderTemplateVariables(tpl, {
      customer_name: "Amad Irfan",
      invoice_number: "2612020001",
      total_amount: "Rs 2200.00",
      payment_status: "PAID",
      store_name: "THS",
      pending_balance: "Rs 0.00",
    });
    expect(rendered).toBe(
      "Hello Amad Irfan, Invoice #2612020001 total Rs 2200.00 (PAID) at THS. Due: Rs 0.00."
    );
  });

  it("preserves unknown tokens safely without throwing", () => {
    const rendered = renderTemplateVariables("Hi {{customer_name}}, code {{unknown_token}}", {
      customer_name: "Ali",
    });
    expect(rendered).toBe("Hi Ali, code {{unknown_token}}");
  });
});
