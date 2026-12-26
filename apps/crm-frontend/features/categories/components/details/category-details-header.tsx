"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { PageBackButton } from "@/components/page-back-button";
import { ROUTES } from "@/lib/routes";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { CategoryDetailsData } from "../../types";

export interface CategoryDetailsHeaderProps {
  category: CategoryDetailsData;
  onEdit: () => void;
  onAddSubcategory: () => void;
  onToggleStatus: () => void;
  onRequestDelete: () => void;
  isStatusToggling: boolean;
}

export function CategoryDetailsHeader({
  category,
  onEdit,
  onAddSubcategory,
  onToggleStatus,
  onRequestDelete,
  isStatusToggling,
}: CategoryDetailsHeaderProps) {
  const isActive = category.isActive !== false;
  const isDeleted = Boolean(category.isDeleted);

  return (
    <div className="flex w-full flex-col md:flex-row md:items-center justify-between gap-3 p-3 bg-card border border-border rounded-md shadow-2xs">
      <div className="flex items-start gap-2.5">
        <PageBackButton href={ROUTES.CATEGORIES} label="Categories" />
        <div
          className="h-10 w-10 rounded-md flex items-center justify-center shrink-0 border border-border"
          style={{ backgroundColor: `${category.colorBadge || "#4f46e5"}15`, color: category.colorBadge || "#4f46e5" }}
        >
          <DynamicIcon name={category.icon || "category"} className="text-xl" />
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-mono text-muted-foreground">{category.slug}</span>

            {isDeleted ? (
              <Badge variant="destructive" className="text-[10px] font-semibold py-0 px-2">
                In Trash (Soft-Deleted)
              </Badge>
            ) : isActive ? (
              <Badge className="bg-emerald-600/10 text-emerald-600 border-emerald-600/20 text-[10px] font-semibold py-0 px-2">
                Active Vertical
              </Badge>
            ) : (
              <Badge variant="outline" className="text-rose-500 border-rose-500/30 bg-rose-500/10 text-[10px] font-semibold py-0 px-2">
                Disabled / Inactive
              </Badge>
            )}
          </div>

          <h1 className="text-base font-bold text-foreground mt-0.5 flex items-center gap-2">
            <span>{category.name}</span>
            {category.parentCategories && category.parentCategories.length > 0 ? (
              <span className="text-xs font-normal text-muted-foreground font-mono">
                (Parents: {category.parentCategories.map((p) => p.name).join(", ")})
              </span>
            ) : category.parent ? (
              <span className="text-xs font-normal text-muted-foreground font-mono">
                (Parent: {category.parent.name})
              </span>
            ) : null}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
            {category.description || "No vertical scope description provided."}
          </p>
        </div>
      </div>

      {/* Action buttons: Primary add/edit visible, dangerous status/delete moved into guarded dropdown */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <Button
          size="sm"
          onClick={onAddSubcategory}
          className="gap-1.5 text-xs h-8 rounded-md"
        >
          <GoogleIcon name="add" className="text-xs" />
          <span>Add Subcategory</span>
        </Button>

        <Button
          size="sm"
          variant="outline"
          onClick={onEdit}
          className="gap-1.5 text-xs h-8 rounded-md"
        >
          <GoogleIcon name="edit" className="text-xs" />
          <span>Edit</span>
        </Button>

        {/* Guarded More Actions Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              variant="outline"
              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
              title="More actions"
            >
              <GoogleIcon name="more_vert" className="text-sm" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 text-xs p-1">
            <DropdownMenuItem
              onClick={onToggleStatus}
              disabled={isStatusToggling}
              className="gap-2 cursor-pointer"
            >
              <GoogleIcon
                name={isActive ? "block" : "check_circle"}
                className={`text-xs ${isActive ? "text-amber-500" : "text-emerald-600"}`}
              />
              <span>{isActive ? "Disable Category" : "Reactivate Category"}</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={onRequestDelete}
              className="gap-2 text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
            >
              <GoogleIcon name="delete" className="text-xs" />
              <span>Move to Trash</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
