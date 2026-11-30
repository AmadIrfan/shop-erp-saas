import { eq, inArray } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import {
  categories,
  categoryActivities,
  categoryRelationships,
  type NewCategory,
} from "./schema";

export type SaveCategoryInput = NewCategory & {
  parentIds?: string[];
};

export async function saveCategory(category: SaveCategoryInput, performedByName = "Admin") {
  await ensureDatabaseAndTablesExist();
  const parentIds = category.parentIds || (category.parentId ? [category.parentId] : []);
  const primaryParentId = parentIds.length > 0 ? parentIds[0] : (category.parentId || null);

  const payload: NewCategory = {
    ...category,
    parentId: primaryParentId,
  };
  delete (payload as Record<string, unknown>).parentIds;

  if (category.id) {
    const [existing] = await db.select().from(categories).where(eq(categories.id, category.id));
    const [updated] = await db
      .update(categories)
      .set({ ...payload, updatedAt: new Date() })
      .where(eq(categories.id, category.id))
      .returning();

    if (category.parentIds !== undefined) {
      await db.delete(categoryRelationships).where(eq(categoryRelationships.childId, category.id));
      for (const pId of parentIds) {
        if (pId && pId !== category.id) {
          await db.insert(categoryRelationships).values({ parentId: pId, childId: category.id }).onConflictDoNothing();
        }
      }
    }

    await db.insert(categoryActivities).values({
      categoryId: category.id,
      actionType: "UPDATE",
      fieldName: "details",
      oldValue: existing?.name || "",
      newValue: category.name || "",
      description: `Updated category "${category.name}" details and settings`,
      performedByName,
    });

    return updated;
  }

  const [created] = await db.insert(categories).values(payload).returning();

  for (const pId of parentIds) {
    if (pId && pId !== created.id) {
      await db.insert(categoryRelationships).values({ parentId: pId, childId: created.id }).onConflictDoNothing();
    }
  }

  await db.insert(categoryActivities).values({
    categoryId: created.id,
    actionType: primaryParentId ? "SUBCATEGORY_ADDED" : "CREATION",
    description: primaryParentId
      ? `Added subcategory "${created.name}"`
      : `Created department category "${created.name}"`,
    performedByName,
  });

  return created;
}

export async function updateCategoryStatus(id: string, isActive: boolean, performedByName = "Admin") {
  await ensureDatabaseAndTablesExist();
  const [existing] = await db.select().from(categories).where(eq(categories.id, id));
  if (!existing) throw new Error("Category not found");

  const [updated] = await db
    .update(categories)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(categories.id, id))
    .returning();

  await db.insert(categoryActivities).values({
    categoryId: id,
    actionType: "STATUS_CHANGE",
    fieldName: "isActive",
    oldValue: existing.isActive ? "Active" : "Disabled",
    newValue: isActive ? "Active" : "Disabled",
    description: isActive
      ? `Reactivated category "${existing.name}"`
      : `Disabled category "${existing.name}"`,
    performedByName,
  });

  return updated;
}

export async function softDeleteCategory(id: string, performedByName = "Admin") {
  await ensureDatabaseAndTablesExist();
  const [existing] = await db.select().from(categories).where(eq(categories.id, id));
  if (!existing) throw new Error("Category not found");

  const [deleted] = await db
    .update(categories)
    .set({ isDeleted: true, deletedAt: new Date(), isActive: false, updatedAt: new Date() })
    .where(eq(categories.id, id))
    .returning();

  await db.insert(categoryActivities).values({
    categoryId: id,
    actionType: "DELETION",
    description: `Soft-deleted category "${existing.name}" (moved to Trash)`,
    performedByName,
  });

  return deleted;
}

export async function restoreCategory(id: string, performedByName = "Admin") {
  await ensureDatabaseAndTablesExist();
  const [existing] = await db.select().from(categories).where(eq(categories.id, id));
  if (!existing) throw new Error("Category not found");

  const [restored] = await db
    .update(categories)
    .set({ isDeleted: false, deletedAt: null, isActive: true, updatedAt: new Date() })
    .where(eq(categories.id, id))
    .returning();

  await db.insert(categoryActivities).values({
    categoryId: id,
    actionType: "RESTORE",
    description: `Restored category "${existing.name}" from Trash`,
    performedByName,
  });

  return restored;
}

export async function reorderCategories(
  items: Array<{ id: string; displayOrder: number }>,
  performedByName = "Admin"
) {
  await ensureDatabaseAndTablesExist();
  for (const item of items) {
    await db
      .update(categories)
      .set({ displayOrder: item.displayOrder, updatedAt: new Date() })
      .where(eq(categories.id, item.id));
  }

  if (items.length > 0) {
    await db.insert(categoryActivities).values({
      categoryId: items[0].id,
      actionType: "REORDER",
      description: `Reordered category display hierarchy (${items.length} items)`,
      performedByName,
    });
  }

  return { success: true };
}
