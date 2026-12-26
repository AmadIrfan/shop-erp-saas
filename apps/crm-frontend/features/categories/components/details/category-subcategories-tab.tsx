"use client";

import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { EmptyState } from "@/components/ui/empty-state";
import type { CategoryItem } from "../../types";

export interface CategorySubcategoriesTabProps {
  subcategories: CategoryItem[];
  onAddSubcategory: () => void;
  onEditSubcategory: (cat: CategoryItem) => void;
  onToggleStatus?: (cat: CategoryItem) => void;
}

export function CategorySubcategoriesTab({
  subcategories,
  onAddSubcategory,
  onEditSubcategory,
  onToggleStatus,
}: CategorySubcategoriesTabProps) {
  if (subcategories.length === 0) {
    return (
      <EmptyState
        icon="subdirectory_arrow_right"
        size="sm"
        title="No Subcategories Defined"
        description="This category currently has no nested child groups. Add subcategories to organize products granularly."
        action={
          <Button size="sm" onClick={onAddSubcategory} className="gap-1.5 text-xs h-7 rounded-sm">
            <GoogleIcon name="add" className="text-xs" />
            <span>Add First Subcategory</span>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between pb-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Child Subcategories ({subcategories.length})
        </h3>
        <Button size="sm" variant="outline" onClick={onAddSubcategory} className="gap-1.5 text-xs h-7 rounded-sm">
          <GoogleIcon name="add" className="text-xs" />
          <span>Add Subcategory</span>
        </Button>
      </div>

      <div className="rounded-md border border-border overflow-hidden bg-card/50 shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[240px] text-xs font-bold text-foreground">Subcategory Name</TableHead>
              <TableHead className="w-[180px] text-xs font-bold text-foreground">Slug / Code</TableHead>
              <TableHead className="w-24 text-xs font-bold text-foreground">Status</TableHead>
              <TableHead className="text-xs font-bold text-foreground">Description</TableHead>
              <TableHead className="w-[100px] text-xs font-bold text-foreground text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subcategories.map((sub) => {
              const isActive = sub.isActive !== false;
              return (
                <TableRow key={sub.id} className="hover:bg-muted/30">
                  <TableCell className="py-2.5">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-6 w-6 rounded-sm flex items-center justify-center shrink-0 border border-border/50"
                        style={{
                          backgroundColor: `${sub.colorBadge || "#4f46e5"}18`,
                          color: sub.colorBadge || "#4f46e5",
                        }}
                      >
                        <DynamicIcon name={sub.icon || "category"} className="text-xs" />
                      </div>
                      <span className="font-semibold text-xs text-foreground">{sub.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="py-2.5 font-mono text-xs text-muted-foreground">
                    {sub.slug}
                  </TableCell>
                  <TableCell className="py-2.5">
                    {isActive ? (
                      <Badge className="bg-emerald-600/10 text-emerald-600 border-emerald-600/20 text-[10px] font-medium py-0 px-1.5">
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-rose-500 border-rose-500/30 bg-rose-500/10 text-[10px] font-medium py-0 px-1.5">
                        Disabled
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="py-2.5 text-xs text-muted-foreground">
                    {sub.description || "—"}
                  </TableCell>
                  <TableCell className="py-2.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditSubcategory(sub)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                        title="Edit Subcategory"
                      >
                        <GoogleIcon name="edit" className="text-xs" />
                      </Button>

                      {onToggleStatus && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onToggleStatus(sub)}
                          className={`h-7 w-7 p-0 ${
                            isActive
                              ? "text-muted-foreground hover:text-rose-500"
                              : "text-muted-foreground hover:text-emerald-500"
                          }`}
                          title={isActive ? "Disable" : "Reactivate"}
                        >
                          <GoogleIcon name={isActive ? "close" : "check"} className="text-xs" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

