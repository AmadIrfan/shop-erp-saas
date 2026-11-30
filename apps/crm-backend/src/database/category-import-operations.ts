import { eq } from "drizzle-orm";
import { db } from "./index";
import { ensureDatabaseAndTablesExist } from "./auto-migrate";
import { categories, categoryActivities } from "./schema";
import type { TaxonomyPresetSubcategory } from "./industry-taxonomy-seeds";

export async function importSubcategories(
  parentId: string,
  subcategoriesList: TaxonomyPresetSubcategory[],
  performedByName = "Admin"
) {
  await ensureDatabaseAndTablesExist();
  const [parent] = await db.select().from(categories).where(eq(categories.id, parentId));
  if (!parent) throw new Error("Parent category not found");

  const results = [];
  let order = 0;
  for (const item of subcategoriesList) {
    const cleanSlug = item.slug || item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const [existing] = await db.select().from(categories).where(eq(categories.slug, cleanSlug));
    const finalSlug = existing ? `${cleanSlug}-${Date.now().toString(36).slice(-4)}` : cleanSlug;

    const [created] = await db
      .insert(categories)
      .values({
        parentId,
        name: item.name,
        slug: finalSlug,
        icon: item.icon || "subdirectory_arrow_right",
        searchKeywords: item.searchKeywords || [],
        defaultTaxRate: item.defaultTaxRate || parent.defaultTaxRate || "0",
        defaultMarkupPercent: item.defaultMarkupPercent || parent.defaultMarkupPercent || "20",
        hsCode: item.hsCode || parent.hsCode || null,
        attributeSchema: item.attributeSchema || null,
        displayOrder: order++,
        isActive: true,
      })
      .returning();

    results.push(created);

    await db.insert(categoryActivities).values({
      categoryId: created.id,
      actionType: "SUBCATEGORY_ADDED",
      description: `Imported industry subcategory "${created.name}" under "${parent.name}"`,
      performedByName,
    });
  }

  await db.insert(categoryActivities).values({
    categoryId: parent.id,
    actionType: "SUBCATEGORY_ADDED",
    description: `Batch imported ${results.length} standard industry subcategories`,
    performedByName,
  });

  return results;
}

