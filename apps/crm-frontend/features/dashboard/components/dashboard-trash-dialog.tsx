"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { LoadingState } from "@/components/ui/loading-state";
import { EmptyState } from "@/components/ui/empty-state";
import { apiClient } from "@/lib/api-client";
import { fetchCategoriesAction, restoreCategoryAction } from "@/features/categories/actions";
import type { CategoryItem } from "@/features/categories/types";

export interface DashboardTrashDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onRestored?: () => void;
}

export function DashboardTrashDialog({
  isOpen,
  onClose,
  onRestored,
}: DashboardTrashDialogProps) {
  const [deletedCategories, setDeletedCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    void fetchCategoriesAction({ includeDeleted: true, includeInactive: true }).then((res) => {
      if (!cancelled && res.success && res.data) {
        setDeletedCategories(res.data.filter((c) => c.isDeleted === true));
        setIsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const handleRestore = async (cat: CategoryItem) => {
    setRestoringId(cat.id);
    const res = await apiClient.execute(() => restoreCategoryAction(cat.id), {
      loadingMessage: `Restoring "${cat.name}"...`,
      successMessage: `"${cat.name}" restored successfully`,
      toastId: `restore-${cat.id}`,
    });
    setRestoringId(null);
    if (res.success) {
      setDeletedCategories((prev) => prev.filter((c) => c.id !== cat.id));
      onRestored?.();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg border-border p-4">
        <DialogHeader className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-sm bg-destructive/10 text-destructive">
              <GoogleIcon name="delete" className="text-base" />
            </div>
            <DialogTitle className="text-sm font-bold">
              Catalog Recycle Bin &amp; Soft-Deleted Items
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            Items in the trash are hidden from the POS catalog and product forms. Click Restore to recover them.
          </DialogDescription>
        </DialogHeader>

        <div className="pt-2 max-h-[360px] overflow-y-auto space-y-2">
          {isLoading ? (
            <LoadingState size="md" message="Scanning Trash..." />
          ) : deletedCategories.length === 0 ? (
            <EmptyState
              icon="delete_outline"
              title="Recycle Bin is Empty"
              description="No soft-deleted categories found. Deleted items will appear here for undo and recovery."
            />
          ) : (
            deletedCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between p-2.5 border border-border rounded-md bg-card"
              >
                <div className="flex items-center gap-2.5">
                  <div className="h-7 w-7 rounded-sm bg-muted text-muted-foreground flex items-center justify-center shrink-0">
                    <DynamicIcon name={cat.icon || "category"} className="text-sm" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-foreground">{cat.name}</span>
                      <Badge variant="destructive" className="text-[9px] py-0 px-1 font-mono">
                        Deleted
                      </Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono">
                      {cat.slug} • {cat.productCount ?? 0} products
                    </p>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  disabled={restoringId === cat.id}
                  onClick={() => handleRestore(cat)}
                  className="h-7 text-xs gap-1 border-primary/30 text-primary hover:bg-primary/10"
                >
                  <GoogleIcon name="restore" className="text-xs" />
                  <span>{restoringId === cat.id ? "Restoring..." : "Restore"}</span>
                </Button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
