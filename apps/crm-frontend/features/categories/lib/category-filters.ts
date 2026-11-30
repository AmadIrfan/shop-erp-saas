import type { CategoryItem, CategoriesComponentState } from "../types";

export function filterAndSortCategories(
  categories: CategoryItem[],
  state: CategoriesComponentState,
  mountedAt: number
): CategoryItem[] {
  let list = [...categories];

  // 1. Search Query Filter
  if (state.searchQuery.trim()) {
    const q = state.searchQuery.toLowerCase().trim();
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q)) ||
        c.searchKeywords?.some((k) => k.toLowerCase().includes(q)) ||
        c.subcategories?.some(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.slug.toLowerCase().includes(q) ||
            s.searchKeywords?.some((k) => k.toLowerCase().includes(q))
        )
    );
  }

  // 2. Status & Scope Filters
  if (state.statusFilter === "ACTIVE") {
    list = list.filter((c) => !c.isDeleted && c.isActive !== false);
  } else if (state.statusFilter === "DISABLED") {
    list = list.filter((c) => !c.isDeleted && c.isActive === false);
  } else if (state.statusFilter === "TRASH") {
    list = list.filter((c) => c.isDeleted === true);
  } else {
    list = list.filter((c) => !c.isDeleted);
  }
  if (state.scopeFilter !== "ALL") {
    list = list.filter((c) => (state.scopeFilter === "PARENT" ? !c.parentId : Boolean(c.parentId)));
  }

  // 3. Date Created Filter
  if (state.dateFilter !== "ALL") {
    list = list.filter((c) => {
      if (!c.createdAt) return false;
      const diffDays = (mountedAt - new Date(c.createdAt).getTime()) / 86400000;
      return state.dateFilter === "TODAY" ? diffDays <= 1 : state.dateFilter === "WEEK" ? diffDays <= 7 : diffDays <= 30;
    });
  }

  // 4. Sorting
  const dir = state.sortDirection === "desc" ? -1 : 1;
  if (state.sortField === "name") list.sort((a, b) => a.name.localeCompare(b.name) * dir);
  else if (state.sortField === "products") list.sort((a, b) => ((a.productCount || 0) - (b.productCount || 0)) * dir);
  else if (state.sortField === "date") list.sort((a, b) => ((a.createdAt ? new Date(a.createdAt).getTime() : 0) - (b.createdAt ? new Date(b.createdAt).getTime() : 0)) * dir);
  else list.sort((a, b) => ((a.displayOrder || 0) - (b.displayOrder || 0)) * dir);

  return list;
}

