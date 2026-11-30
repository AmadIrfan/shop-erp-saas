"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { Table, TableBody } from "@/components/ui/table";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { CategoryTableRow } from "./category-table-row";
import { CategoriesTableHeader } from "./categories-table-header";
import { CategoriesTableFooter } from "./categories-table-footer";
import type { CategoryItem } from "../types";

export interface CategoriesTableProps {
  categories: CategoryItem[];
  isLoading: boolean;
  statusFilter: string;
  onStatusChange: (val: string) => void;
  scopeFilter: string;
  onScopeChange: (val: string) => void;
  dateFilter: string;
  onDateChange: (val: string) => void;
  sortField?: string;
  sortDirection?: "asc" | "desc";
  onSortToggle?: (field: string) => void;
  onEdit: (cat: CategoryItem) => void;
  onAddSubcategory: (parentId: string) => void;
  onReorder: (reordered: CategoryItem[]) => void;
  onToggleStatus?: (cat: CategoryItem) => void;
  onRestore?: (cat: CategoryItem) => void;
}

export function CategoriesTable({
  categories,
  isLoading,
  statusFilter,
  onStatusChange,
  scopeFilter,
  onScopeChange,
  dateFilter,
  onDateChange,
  sortField = "order",
  sortDirection = "asc",
  onSortToggle,
  onEdit,
  onAddSubcategory,
  onReorder,
  onToggleStatus,
  onRestore,
}: CategoriesTableProps) {
  const [tableState, setTableState] = useState({
    draggedIndex: null as number | null,
    pageSize: 25,
    visibleCount: 25,
  });
  const observerRef = useRef<HTMLDivElement | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent, index: number) => {
    setTableState((prev) => ({ ...prev, draggedIndex: index }));
    e.dataTransfer.effectAllowed = "move";
  }, []);
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, targetIndex: number) => {
      e.preventDefault();
      const { draggedIndex } = tableState;
      if (draggedIndex === null || draggedIndex === targetIndex) {
        setTableState((prev) => ({ ...prev, draggedIndex: null }));
        return;
      }
      const next = [...categories];
      const [moved] = next.splice(draggedIndex, 1);
      next.splice(targetIndex, 0, moved);
      setTableState((prev) => ({ ...prev, draggedIndex: null }));
      onReorder(next);
    },
    [categories, tableState, onReorder]
  );

  const handleMove = useCallback((index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onReorder(next);
  }, [categories, onReorder]);

  const handleLoadMore = useCallback(() => {
    setTableState((p) => ({ ...p, visibleCount: Math.min(p.visibleCount + p.pageSize, categories.length) }));
  }, [categories.length]);

  const hasMore = tableState.visibleCount < categories.length;
  const pagedCategories = categories.slice(0, tableState.visibleCount);

  useEffect(() => {
    if (!hasMore || isLoading) return;
    const target = observerRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      (entries) => entries[0]?.isIntersecting && handleLoadMore(),
      { threshold: 0.1 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, isLoading, handleLoadMore]);

  return (
    <div className="rounded-md border border-border overflow-hidden bg-card/60 shadow-2xs">
      <Table>
        <CategoriesTableHeader
          statusFilter={statusFilter}
          onStatusChange={onStatusChange}
          scopeFilter={scopeFilter}
          onScopeChange={onScopeChange}
          dateFilter={dateFilter}
          onDateChange={onDateChange}
          sortField={sortField}
          sortDirection={sortDirection}
          onSortToggle={onSortToggle}
        />

        <TableBody>
          {isLoading ? (
            <TableSkeleton rows={8} cols={8} />
          ) : categories.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-12 text-center">
                <EmptyState
                  icon="category"
                  title="No Categories Found"
                  description="No categories match your filter criteria. Adjust filters or click Add Category."
                />
              </td>
            </tr>
          ) : (
            pagedCategories.map((cat, idx) => (
              <CategoryTableRow
                key={cat.id}
                cat={cat}
                index={idx}
                total={categories.length}
                isDragging={tableState.draggedIndex === idx}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onMoveUp={() => handleMove(idx, -1)}
                onMoveDown={() => handleMove(idx, 1)}
                onEdit={onEdit}
                onAddSubcategory={onAddSubcategory}
                onToggleStatus={onToggleStatus}
                onRestore={onRestore}
              />
            ))
          )}
        </TableBody>
      </Table>

      {hasMore && !isLoading && <div ref={observerRef} className="h-2 w-full" />}

      {!isLoading && categories.length > 0 && (
        <CategoriesTableFooter
          totalCount={categories.length}
          visibleCount={tableState.visibleCount}
          pageSize={tableState.pageSize}
          onPageSizeChange={(newSize) =>
            setTableState((p) => ({ ...p, pageSize: newSize, visibleCount: newSize }))
          }
          onLoadMore={handleLoadMore}
          hasMore={hasMore}
        />
      )}
    </div>
  );
}
