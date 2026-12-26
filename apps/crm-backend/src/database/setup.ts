import { db } from "./index";
import { hashPassword } from "./auth";
import {
  storeSettings,
  registers,
  users,
  categories,
  products,
  industryTemplates,
  auditLogs,
  stockLocations,
  keyboardShortcuts,
  backupConfigurations,
} from "./schema";
import { eq } from "drizzle-orm";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { syncSetupFinanceConfig } from "./setup-finance-sync";
import type { SetupPayload } from "./setup-types";

export type { SetupPayload };

/**
 * Executes atomic initialization of store settings, owner user, tax rule, register, categories, and audit log.
 */
export async function initializeStore(payload: SetupPayload) {
  await ensureDatabaseAndTablesExist();

  return await db.transaction(async (tx) => {
    // 0. Deactivate previous active store settings so only the newly initialized store is active
    await tx
      .update(storeSettings)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(storeSettings.isActive, true));

    // 1. Insert Store Settings (UUID generated automatically)
    const [createdSettings] = await tx
      .insert(storeSettings)
      .values({
        storeName: payload.storeName,
        appName: payload.appName || payload.storeName || "Shop POS",
        appIcon: payload.appIcon || "storefront",
        branchCode: payload.branchCode || "MAIN-01",
        industryType: (payload.industryType === "CUSTOM" && payload.customIndustryName)
          ? payload.customIndustryName
          : (payload.industryType || "HARDWARE"),
        phone: payload.phone || null,
        email: payload.email || null,
        address: payload.address || null,
        taxRegistrationNumber: payload.taxRegistrationNumber || null,
        currencyCode: payload.currencyCode || "USD",
        currencySymbol: payload.currencySymbol || "$",
        symbolPlacement: payload.symbolPlacement || "PREFIX",
        decimalPlaces: payload.decimalPlaces ?? 2,
        receiptHeader: payload.receiptHeader || payload.storeName,
        receiptFooter: payload.receiptFooter || "Thank you for shopping with us! Please come again.",
        thermalPrinterName: payload.thermalPrinterName || null,
        a4PrinterName: payload.a4PrinterName || null,
        isInitialized: true,
      })
      .returning();

    // 2. Insert Super Admin / Owner User
    if (!payload.ownerPassword) {
      throw new Error("Store owner password is required.");
    }
    const [owner] = await tx
      .insert(users)
      .values({
        name: payload.ownerName,
        email: payload.ownerEmail.trim().toLowerCase(),
        passwordHash: hashPassword(payload.ownerPassword),
        pinCode: payload.ownerPin || "1234",
        role: "OWNER",
        isActive: true,
      })
      .onConflictDoUpdate({
        target: users.email,
        set: {
          name: payload.ownerName,
          passwordHash: hashPassword(payload.ownerPassword),
          pinCode: payload.ownerPin || "1234",
          role: "OWNER",
          isActive: true,
        },
      })
      .returning();

    // 3. Insert Primary Register
    await tx.insert(registers).values({
      registerCode: payload.registerCode || "REG-01",
      name: payload.registerName || "Front Counter Register",
      status: "ACTIVE",
    }).onConflictDoNothing();

    // 4-5. Sync default tax rule, enabled payment methods, and default currency
    await syncSetupFinanceConfig(tx, payload);

    // 6. Fetch starter categories from industry_templates table in DB
    const templates = await tx
      .select()
      .from(industryTemplates)
      .where(eq(industryTemplates.code, payload.industryType || "HARDWARE"))
      .limit(1);

    const categoriesToSeed =
      templates.length > 0 && Array.isArray(templates[0].starterCategories)
        ? (templates[0].starterCategories as Array<{ name: string; slug: string; description: string }>)
        : [{ name: "General Merchandise", slug: "general", description: "Standard inventory items" }];

    for (const cat of categoriesToSeed) {
      await tx.insert(categories).values(cat).onConflictDoNothing();
    }

    // 7. Record Audit Log in Database
    await tx.insert(auditLogs).values({
      action: "STORE_INITIALIZED",
      category: "SETUP",
      performedBy: payload.ownerEmail,
      details: JSON.stringify({
        storeName: payload.storeName,
        branch: payload.branchCode,
        currency: payload.currencyCode,
        industry: payload.industryType,
      }),
    });

    // 8. Insert Stock Locations, Shortcuts & Backup Configuration
    if (payload.stockLocations?.length) {
      for (const loc of payload.stockLocations) {
        await tx.insert(stockLocations).values({ ...loc, storeId: createdSettings.id }).onConflictDoUpdate({
          target: stockLocations.code,
          set: { name: loc.name, type: loc.type || "FRONT_DISPLAY", description: loc.description || null, storeId: createdSettings.id },
        });
      }
    }
    if (payload.keyboardShortcuts?.length) {
      for (const sc of payload.keyboardShortcuts) {
        await tx.insert(keyboardShortcuts).values({ ...sc, storeId: createdSettings.id }).onConflictDoUpdate({
          target: keyboardShortcuts.actionCode,
          set: { actionName: sc.actionName, keyCombination: sc.keyCombination, category: sc.category || "BILLING", storeId: createdSettings.id },
        });
      }
    }
    if (payload.backupConfiguration) {
      await tx.insert(backupConfigurations).values({
        storeId: createdSettings.id,
        ...payload.backupConfiguration,
      });
    }

    if (payload.loadSampleProducts) {
      const sampleItems = [
        { name: "Sample Item 1 (Standard)", sku: "SAMPLE-001", price: "250.00", costPrice: "180.00", stockQuantity: 50, unit: "PCS" },
        { name: "Sample Item 2 (Hardware)", sku: "SAMPLE-002", price: "1200.00", costPrice: "900.00", stockQuantity: 25, unit: "PCS" },
        { name: "Sample Item 3 (Bulk)", sku: "SAMPLE-003", price: "450.00", costPrice: "320.00", stockQuantity: 100, unit: "KG" },
      ];
      for (const sp of sampleItems) {
        await tx.insert(products).values(sp).onConflictDoNothing();
      }
    }

    return { success: true, store: createdSettings, owner };
  });
}

export async function updateStoreBillingRules(input: {
  invoiceNumberFormat: "SERIAL" | "DATE_BASED";
  customerUniquenessRule: "PHONE_OR_CNIC" | "CNIC_REQUIRED" | "PHONE_REQUIRED";
  defaultCountryCode?: string;
}) {
  await ensureDatabaseAndTablesExist();
  const [updated] = await db
    .update(storeSettings)
    .set({
      invoiceNumberFormat: input.invoiceNumberFormat,
      customerUniquenessRule: input.customerUniquenessRule,
      defaultCountryCode: input.defaultCountryCode || "PK",
      updatedAt: new Date(),
    })
    .where(eq(storeSettings.isActive, true))
    .returning();
  return updated || null;
}
