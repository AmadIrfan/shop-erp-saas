import { eq, inArray } from "drizzle-orm";
import { currencies, paymentMethods, taxRules } from "./schema";
import type { db } from "./index";
import type { SetupPayload } from "./setup-types";

type DbTx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function syncSetupFinanceConfig(tx: DbTx, payload: SetupPayload): Promise<void> {
  if (payload.taxRate && parseFloat(payload.taxRate) > 0) {
    const cleanTaxName = (payload.taxName || "Standard Tax").trim();
    await tx.update(taxRules).set({ isDefault: false, updatedAt: new Date() });
    const [existingTax] = await tx.select().from(taxRules).where(eq(taxRules.name, cleanTaxName)).limit(1);
    if (existingTax) {
      await tx
        .update(taxRules)
        .set({ rate: payload.taxRate, isInclusive: payload.taxInclusive ?? false, isDefault: true, isActive: true, updatedAt: new Date() })
        .where(eq(taxRules.id, existingTax.id));
    } else {
      await tx.insert(taxRules).values({ name: cleanTaxName, rate: payload.taxRate, isInclusive: payload.taxInclusive ?? false, isDefault: true, isActive: true });
    }
  }

  if (payload.enabledPaymentMethodCodes && payload.enabledPaymentMethodCodes.length > 0) {
    await tx.update(paymentMethods).set({ isEnabled: false });
    await tx.update(paymentMethods).set({ isEnabled: true }).where(inArray(paymentMethods.code, payload.enabledPaymentMethodCodes));
  }

  if (payload.currencyCode) {
    await tx.update(currencies).set({ isDefault: false, updatedAt: new Date() });
    await tx.update(currencies).set({ isDefault: true, isEnabled: true, updatedAt: new Date() }).where(eq(currencies.code, payload.currencyCode));
  }
}
