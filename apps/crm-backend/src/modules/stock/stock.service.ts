import { Injectable } from "@nestjs/common";
import { asc } from "drizzle-orm";
import { db, stockLocations, transferStock, restockProduct, getLowStockReport, eq } from "@/database";

@Injectable()
export class StockService {
  async getLocations() {
    return await db
      .select()
      .from(stockLocations)
      .where(eq(stockLocations.isActive, true))
      .orderBy(asc(stockLocations.displayOrder), asc(stockLocations.createdAt));
  }

  async getAllLocations() {
    return await db
      .select()
      .from(stockLocations)
      .orderBy(asc(stockLocations.displayOrder), asc(stockLocations.createdAt));
  }

  async saveLocation(input: {
    id?: string;
    name: string;
    code: string;
    type?: string;
    description?: string;
    isDefault?: boolean;
  }) {
    const cleanCode = input.code.trim().toUpperCase().replace(/\s+/g, "_");
    if (input.isDefault) {
      await db.update(stockLocations).set({ isDefault: false });
    }
    if (input.id) {
      const [updated] = await db
        .update(stockLocations)
        .set({
          name: input.name.trim(),
          code: cleanCode,
          type: input.type || "STORE",
          description: input.description?.trim() || null,
          isDefault: Boolean(input.isDefault),
          updatedAt: new Date(),
        })
        .where(eq(stockLocations.id, input.id))
        .returning();
      return updated;
    }
    const [created] = await db
      .insert(stockLocations)
      .values({
        name: input.name.trim(),
        code: cleanCode,
        type: input.type || "STORE",
        description: input.description?.trim() || null,
        isDefault: Boolean(input.isDefault),
        isActive: true,
      })
      .returning();
    return created;
  }

  async toggleLocationStatus(id: string, isActive: boolean) {
    const [updated] = await db
      .update(stockLocations)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(stockLocations.id, id))
      .returning();
    return updated;
  }

  async transfer(params: {
    productId: string;
    fromLocationId: string;
    toLocationId: string;
    quantity: number;
    reason: string;
    performedBy: { id?: string; name: string; email?: string };
  }) {
    return await transferStock(params);
  }

  async restock(params: {
    productId: string;
    locationId: string;
    quantity: number;
    reason: string;
    notes?: string;
    performedBy: { id?: string; name: string; email?: string };
  }) {
    return await restockProduct(params);
  }

  async getLowStock(locationId?: string, includeZeroOnly?: boolean) {
    return await getLowStockReport({ locationId, includeZeroOnly });
  }
}
