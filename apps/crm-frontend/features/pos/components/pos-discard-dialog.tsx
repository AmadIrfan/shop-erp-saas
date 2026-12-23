"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface PosDiscardDialogProps {
  isOpen: boolean;
  itemCount: number;
  hasHeldDraft: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function PosDiscardDialog({ isOpen, itemCount, hasHeldDraft, onClose, onConfirm }: PosDiscardDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Discard Current Invoice?</DialogTitle>
          <DialogDescription>
            Clears all {itemCount} item(s) from the cart{hasHeldDraft ? " and removes the saved draft" : ""}.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="button" variant="destructive" size="sm" onClick={onConfirm}>Discard Invoice</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
