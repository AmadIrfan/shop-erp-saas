"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";

export interface CategoryDeleteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  categoryName: string;
  subcategoriesCount?: number;
  productsCount?: number;
  isDeleting: boolean;
  onConfirm: () => Promise<void>;
}

export function CategoryDeleteDialog({
  isOpen,
  onClose,
  categoryName,
  subcategoriesCount = 0,
  productsCount = 0,
  isDeleting,
  onConfirm,
}: CategoryDeleteDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md border-border p-4">
        <DialogHeader className="space-y-1.5">
          <div className="flex items-center gap-2 text-destructive">
            <div className="p-1.5 rounded-sm bg-destructive/10">
              <GoogleIcon name="delete" className="text-lg" />
            </div>
            <DialogTitle className="text-sm font-bold">
              Move &ldquo;{categoryName}&rdquo; to Trash?
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-muted-foreground leading-relaxed pt-1">
            This will soft-delete the vertical and hide it from the active POS catalog and creation dropdowns.
            {subcategoriesCount > 0 && (
              <span className="block mt-1 text-foreground font-medium">
                ⚠️ Includes {subcategoriesCount} nested subcategories.
              </span>
            )}
            {productsCount > 0 && (
              <span className="block text-foreground font-medium">
                📦 {productsCount} products belong to this category.
              </span>
            )}
            <span className="block mt-2 text-[11px] text-muted-foreground">
              You can undo this action immediately or restore it anytime from the Dashboard &amp; Trash filter.
            </span>
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex items-center justify-end gap-2 pt-3 border-t border-border mt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isDeleting}
            className="text-xs h-8"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={onConfirm}
            disabled={isDeleting}
            className="text-xs h-8 gap-1.5"
          >
            <GoogleIcon name="delete" className="text-xs" />
            <span>{isDeleting ? "Moving to Trash..." : "Move to Trash"}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

