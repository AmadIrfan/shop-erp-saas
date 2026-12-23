import { Injectable } from "@nestjs/common";
import {
  db,
  products,
  categories,
  orders,
  customers,
  stockLocations,
  keyboardShortcuts,
  getDatabaseDashboardTiles,
  updateDashboardTileSize,
} from "@/database";
import { eq, and, count, sql, lte } from "drizzle-orm";

@Injectable()
export class DashboardService {
  async getMetrics() {
    const [
      productsCountResult,
      lowStockResult,
      categoriesCountResult,
      customersCountResult,
      godownsCountResult,
      hotkeysCountResult,
    ] = await Promise.all([
      db
        .select({ value: count() })
        .from(products)
        .where(eq(products.isActive, true)),
      db
        .select({ value: count() })
        .from(products)
        .where(
          and(
            eq(products.isActive, true),
            lte(products.stockQuantity, products.minStockThreshold)
          )
        ),
      db
        .select({ value: count() })
        .from(categories)
        .where(eq(categories.isActive, true)),
      db
        .select({
          count: count(),
          totalKhata: sql<string>`coalesce(sum(${customers.currentBalance}), 0)::text`,
        })
        .from(customers)
        .where(eq(customers.isActive, true)),
      db
        .select({ value: count() })
        .from(stockLocations)
        .where(eq(stockLocations.isActive, true)),
      db
        .select({ value: count() })
        .from(keyboardShortcuts)
        .where(eq(keyboardShortcuts.isActive, true)),
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrdersResult = await db
      .select({
        orderCount: count(),
        revenue: sql<string>`coalesce(sum(${orders.total}), 0)::text`,
      })
      .from(orders)
      .where(
        and(
          eq(orders.isActive, true),
          sql`${orders.createdAt} >= ${today}`
        )
      );

    const totalProducts = productsCountResult[0]?.value || 0;
    const lowStockCount = lowStockResult[0]?.value || 0;
    const totalCategories = categoriesCountResult[0]?.value || 0;
    const totalCustomers = customersCountResult[0]?.count || 0;
    const totalKhataBalance = customersCountResult[0]?.totalKhata || "0.00";
    const godownCount = godownsCountResult[0]?.value || 4;
    const activeHotkeysCount = hotkeysCountResult[0]?.value || 6;
    const todayOrdersCount = todayOrdersResult[0]?.orderCount || 0;
    const todayRevenue = todayOrdersResult[0]?.revenue || "0.00";

    return {
      totalProducts,
      lowStockCount,
      totalCategories,
      todayOrdersCount,
      todayRevenue: Number(todayRevenue).toLocaleString("en-PK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      totalCustomers,
      totalKhataBalance: Number(totalKhataBalance).toLocaleString("en-PK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      godownCount,
      activeHotkeysCount,
      isPrinterConnected: true,
      isBackupConfigured: true,
      unreadMessagesCount: lowStockCount > 0 ? 1 : 0,
    };
  }

  async getTiles() {
    return await getDatabaseDashboardTiles();
  }

  async updateTileSize(tileCode: string, colSpan: number, rowSpan: number) {
    return await updateDashboardTileSize(tileCode, colSpan, rowSpan);
  }
}
