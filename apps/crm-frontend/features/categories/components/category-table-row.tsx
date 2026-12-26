"use client";

import React from "react";
import Link from "next/link";
import { TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";
import type { CategoryItem } from "../types";

export interface CategoryTableRowProps {
  cat: CategoryItem;
  index: number;
  total: number;
  isDragging?: boolean;
  onDragStart: (e: React.DragEvent, index: number) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onEdit: (cat: CategoryItem) => void;
  onAddSubcategory: (parentId: string) => void;
  onToggleStatus?: (cat: CategoryItem) => void;
  onRestore?: (cat: CategoryItem) => void;
}

export function CategoryTableRow({
  cat,
  index,
  total,
  isDragging,
  onDragStart,
  onDragOver,
  onDrop,
  onMoveUp,
  onMoveDown,
  onEdit,
  onAddSubcategory,
  onToggleStatus,
  onRestore,
}: CategoryTableRowProps) {
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const isActive = cat.isActive !== false;
  const isDeleted = Boolean(cat.isDeleted);
  const isSub = Boolean(cat.parentId);
  const createdDateStr = cat.createdAt ? new Date(cat.createdAt).toLocaleDateString() : "—";
  const subCount = cat.subcategories?.length || 0;

  return (
    <TableRow
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, index)}
      className={`hover:bg-muted/30 font-medium transition-colors ${isDragging ? "opacity-30 bg-muted/60" : ""}`}
    >
      {/* 1. Order & Grip Handle */}
      <TableCell className="py-1.5 px-2 w-14 text-center">
        <div className="flex items-center gap-1 justify-center">
          <div className="cursor-grab active:cursor-grabbing text-muted-foreground/60 hover:text-foreground" title="Drag to reorder">
            <GoogleIcon name="drag_indicator" className="text-sm" />
          </div>
          <span className="text-[10px] font-mono font-bold text-muted-foreground">#{index + 1}</span>
        </div>
      </TableCell>

      {/* 2. Category Name & Slug & Description */}
      <TableCell className="py-1.5 px-2 min-w-[200px]">
        <div className="flex items-center gap-2">
          <div
            className="h-6 w-6 rounded-sm flex items-center justify-center shrink-0 border border-border/50"
            style={{
              backgroundColor: `${cat.colorBadge || "#4f46e5"}18`,
              color: cat.colorBadge || "#4f46e5",
            }}
          >
            <DynamicIcon name={cat.icon || "category"} className="text-xs" />
          </div>
          <div className="flex flex-col min-w-0">
            <Link href={ROUTES.CATEGORY_DETAILS(cat.id)} className="font-semibold text-xs text-foreground hover:text-primary transition-colors truncate">
              {cat.name}
            </Link>
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground truncate">
              <span className="font-mono text-[9px]">{cat.slug}</span>
              {cat.description && <span>• {cat.description}</span>}
            </div>
          </div>
        </div>
      </TableCell>

      {/* 3. Hierarchy Scope (Root Dept vs Subcategory) */}
      <TableCell className="py-1.5 px-2 w-32">
        {isSub ? (
          <Badge variant="outline" className="text-[10px] py-0 px-1.5 bg-blue-500/10 text-blue-500 border-blue-500/20 font-medium">
            <GoogleIcon name="subdirectory_arrow_right" className="text-[9px] mr-1" />
            Subcategory
          </Badge>
        ) : (
          <Badge variant="outline" className="text-[10px] py-0 px-1.5 font-medium bg-muted text-foreground">
            Department
          </Badge>
        )}
      </TableCell>

      {/* 4. Status Badge */}
      <TableCell className="py-1.5 px-2 w-20">
        {isDeleted ? (
          <Badge variant="destructive" className="text-[10px] font-medium py-0 px-1.5">
            Trash
          </Badge>
        ) : isActive ? (
          <Badge className="bg-emerald-600/10 text-emerald-600 border-emerald-600/20 text-[10px] font-medium py-0 px-1.5">
            Active
          </Badge>
        ) : (
          <Badge variant="outline" className="text-rose-500 border-rose-500/30 bg-rose-500/10 text-[10px] font-medium py-0 px-1.5">
            Disabled
          </Badge>
        )}
      </TableCell>

      {/* 5. Products Count */}
      <TableCell className="py-1.5 px-2 w-24 font-mono text-xs text-foreground">
        <span className="font-bold">{cat.productCount ?? 0}</span>
        <span className="text-[10px] text-muted-foreground ml-1">items</span>
      </TableCell>

      {/* 6. Subcategories Count & Badges */}
      <TableCell className="py-1.5 px-2 min-w-[140px]">
        {subCount > 0 ? (
          <div className="flex items-center gap-1 flex-wrap">
            <span className="text-[10px] font-semibold text-primary">{subCount} sub</span>
            {cat.subcategories?.slice(0, 2).map((sub) => (
              <Badge key={sub.id} variant="outline" className="text-[9px] py-0 px-1 font-normal text-muted-foreground">
                {sub.name}
              </Badge>
            ))}
            {subCount > 2 && <span className="text-[9px] text-muted-foreground font-mono">+{subCount - 2}</span>}
          </div>
        ) : (
          <span className="text-[10px] text-muted-foreground italic">None</span>
        )}
      </TableCell>

      {/* 7. Created Date */}
      <TableCell className="py-1.5 px-2 w-24 text-[10px] font-mono text-muted-foreground">
        {createdDateStr}
      </TableCell>

      {/* 8. Management Actions */}
      <TableCell className="py-1.5 px-2 text-right w-44">
        <div className="flex items-center justify-end gap-0.5">
          {isDeleted && onRestore ? (
            <Button variant="outline" size="sm" onClick={() => onRestore(cat)} className="h-6 px-2 text-[11px] gap-1 text-primary hover:bg-primary/10" title="Restore from Trash">
              <GoogleIcon name="restore" className="text-xs" />
              <span>Restore</span>
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" disabled={isFirst} onClick={() => onMoveUp(index)} className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground" title="Move up"><GoogleIcon name="arrow_upward" className="text-[11px]" /></Button>
              <Button variant="ghost" size="sm" disabled={isLast} onClick={() => onMoveDown(index)} className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground" title="Move down"><GoogleIcon name="arrow_downward" className="text-[11px]" /></Button>
              <Link href={ROUTES.CATEGORY_DETAILS(cat.id)}><Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground hover:text-primary" title="View Details"><GoogleIcon name="visibility" className="text-[11px]" /></Button></Link>
              <Button variant="ghost" size="sm" onClick={() => onAddSubcategory(cat.id)} className="h-6 w-6 p-0 text-muted-foreground hover:text-primary" title="Add Subcategory"><GoogleIcon name="add" className="text-[11px]" /></Button>
              <Button variant="ghost" size="sm" onClick={() => onEdit(cat)} className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground" title="Edit"><GoogleIcon name="edit" className="text-[11px]" /></Button>
              {onToggleStatus && (
                <Button variant="ghost" size="sm" onClick={() => onToggleStatus(cat)} className={`h-6 w-6 p-0 ${isActive ? "text-muted-foreground hover:text-rose-500" : "text-muted-foreground hover:text-emerald-500"}`} title={isActive ? "Disable Category" : "Reactivate Category"}><GoogleIcon name={isActive ? "close" : "check"} className="text-[11px]" /></Button>
              )}
            </>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}
