import { db } from "./index";
import {
  storeSettings,
  taxRules,
  registers,
  users,
  categories,
  products,
  customers,
  paymentMethods,
  auditLogs,
} from "./schema";
import { inArray } from "drizzle-orm";

export interface BackupCategory { name: string; slug: string; description?: string; icon?: string; }
export interface BackupProduct { name: string; sku: string; barcode?: string; price: string; costPrice?: string; stockQuantity: number; categorySlug?: string; minStockThreshold?: number; }
export interface BackupCustomer { name: string; phone?: string; cnic?: string; creditLimit?: string; currentBalance?: string; allowCredit?: boolean; }

export interface StoreBackupData {
  store: {
    storeName: string; branchCode?: string; industryType?: string;
    currencyCode: string; currencySymbol: string; taxRegistrationNumber?: string;
    phone?: string; email?: string; address?: string; receiptHeader?: string; receiptFooter?: string;
  };
  owner: { name: string; email: string; pinCode?: string; };
  register?: { code?: string; name?: string; };
  taxRule?: { name?: string; rate?: string; };
  categories?: BackupCategory[];
  products?: BackupProduct[];
  customers?: BackupCustomer[];
}

export async function restoreStoreFromBackup(backup: StoreBackupData) {
  return await db.transaction(async (tx) => {
    // 1. Insert Store Profile
    const [store] = await tx
      .insert(storeSettings)
      .values({
        storeName: backup.store.storeName,
        branchCode: backup.store.branchCode || "MAIN-01",
        industryType: backup.store.industryType || "GROCERY",
        currencyCode: backup.store.currencyCode || "PKR",
        currencySymbol: backup.store.currencySymbol || "Rs",
        phone: backup.store.phone || null,
        email: backup.store.email || null,
        address: backup.store.address || null,
        taxRegistrationNumber: backup.store.taxRegistrationNumber || null,
        receiptHeader: backup.store.receiptHeader || "Bismillah-ir-Rahman-ir-Rahim",
        receiptFooter: backup.store.receiptFooter || "Shukriya! Please visit us again.",
        isInitialized: true,
      })
      .returning();

    // 2. Insert Super Admin User
    await tx.insert(users).values({
      name: backup.owner.name,
      email: backup.owner.email,
      passwordHash: "hashed_master_pass",
      pinCode: backup.owner.pinCode || "1234",
      role: "OWNER",
      isActive: true,
    });

    // 3. Insert Register
    await tx.insert(registers).values({
      registerCode: backup.register?.code || "POS-01",
      name: backup.register?.name || "Main Counter",
      status: "ACTIVE",
    });

    // 4. Insert Default Tax
    if (backup.taxRule?.rate) {
      await tx.insert(taxRules).values({
        name: backup.taxRule.name || "GST (FBR)",
        rate: backup.taxRule.rate,
        isDefault: true,
      });
    }

    // 5. Insert Categories & Map IDs
    const categoryMap = new Map<string, string>();
    if (backup.categories && backup.categories.length > 0) {
      for (const cat of backup.categories) {
        const [insertedCat] = await tx
          .insert(categories)
          .values({
            name: cat.name,
            slug: cat.slug,
            description: cat.description || null,
            icon: cat.icon || "category",
          })
          .returning();
        categoryMap.set(cat.slug, insertedCat.id);
      }
    }

    // 6. Insert Products
    if (backup.products && backup.products.length > 0) {
      for (const prod of backup.products) {
        const catId = prod.categorySlug ? categoryMap.get(prod.categorySlug) || null : null;
        await tx.insert(products).values({
          name: prod.name,
          sku: prod.sku,
          barcode: prod.barcode || null,
          price: prod.price,
          costPrice: prod.costPrice || null,
          stockQuantity: prod.stockQuantity,
          minStockThreshold: prod.minStockThreshold ?? 5,
          categoryId: catId,
          isAvailable: true,
        });
      }
    }

    // 7. Insert Customers (Khata Accounts)
    if (backup.customers && backup.customers.length > 0) {
      for (const cust of backup.customers) {
        await tx.insert(customers).values({
          name: cust.name,
          phone: cust.phone || null,
          cnic: cust.cnic || null,
          creditLimit: cust.creditLimit || "50000.00",
          currentBalance: cust.currentBalance || "0.00",
          allowCredit: cust.allowCredit ?? true,
        });
      }
    }

    // 8. Enable Standard Payment Methods
    await tx
      .update(paymentMethods)
      .set({ isEnabled: true })
      .where(inArray(paymentMethods.code, ["CASH", "CARD", "MOBILE_QR", "STORE_CREDIT"]));

    // 9. Record Audit Log
    await tx.insert(auditLogs).values({
      action: "RESTORE_FROM_BACKUP",
      performedBy: backup.owner.email,
      details: JSON.stringify({
        storeName: backup.store.storeName,
        categoriesCount: backup.categories?.length || 0,
        productsCount: backup.products?.length || 0,
        customersCount: backup.customers?.length || 0,
      }),
    });

    return { success: true, store };
  });
}
