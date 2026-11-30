import { and, eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import {
  productActivities,
  productLocationStock,
} from "./schema";

export async function transferStock(params: {
  productId: string;
  fromLocationId: string;
  toLocationId: string;
  quantity: number;
  reason: string;
  performedBy: { id?: string; name: string; email?: string };
}) {
  await ensureDatabaseAndTablesExist();

  const [fromLs] = await db
    .select()
    .from(productLocationStock)
    .where(
      and(
        eq(productLocationStock.productId, params.productId),
        eq(productLocationStock.locationId, params.fromLocationId)
      )
    );

  const currentFromQty = fromLs ? fromLs.quantity : 0;
  if (currentFromQty < params.quantity) {
    throw new Error(`Insufficient stock: available ${currentFromQty}, requested ${params.quantity}`);
  }

  // Deduct from source
  await db
    .update(productLocationStock)
    .set({ quantity: currentFromQty - params.quantity, updatedAt: new Date() })
    .where(eq(productLocationStock.id, fromLs.id));

  // Add to destination
  const [toLs] = await db
    .select()
    .from(productLocationStock)
    .where(
      and(
        eq(productLocationStock.productId, params.productId),
        eq(productLocationStock.locationId, params.toLocationId)
      )
    );

  if (toLs) {
    await db
      .update(productLocationStock)
      .set({ quantity: toLs.quantity + params.quantity, updatedAt: new Date() })
      .where(eq(productLocationStock.id, toLs.id));
  } else {
    await db.insert(productLocationStock).values({
      productId: params.productId,
      locationId: params.toLocationId,
      quantity: params.quantity,
    });
  }

  // Record activity
  await db.insert(productActivities).values({
    productId: params.productId,
    actionType: "TRANSFER",
    reason: params.reason || "Inter-godown transfer",
    notes: `Transferred ${params.quantity} units from location ${params.fromLocationId} to ${params.toLocationId}`,
    performedById: params.performedBy.id,
    performedByName: params.performedBy.name,
    performedByEmail: params.performedBy.email,
  });

  return { success: true };
}

