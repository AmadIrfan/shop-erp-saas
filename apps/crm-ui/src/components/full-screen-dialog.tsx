"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { DynamicIcon } from "./app-icon";
import { GoogleIcon } from "./google-icon";
import { Button } from "./button";
import { cn } from "../lib/utils";

export interface FullScreenDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  icon?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function FullScreenDialog({
  isOpen,
  onClose,
  title,
  description,
  icon,
  children,
  footer,
  className,
}: FullScreenDialogProps) {
  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs transition-opacity animate-in fade-in-0 duration-150" />
        <DialogPrimitive.Content
          className={cn(
            "fixed inset-0 z-50 flex flex-col bg-background text-foreground shadow-2xl focus:outline-none animate-in zoom-in-95 fade-in-0 duration-150",
            className
          )}
        >
          {/* Edge-to-Edge Header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-card/60 shrink-0">
            <div className="flex items-center gap-2.5">
              {icon && (
                <div className="p-1.5 rounded-sm bg-primary/10 text-primary">
                  <DynamicIcon name={icon} className="text-base" />
                </div>
              )}
              <div>
                <DialogPrimitive.Title className="text-sm font-semibold tracking-tight text-foreground">
                  {title}
                </DialogPrimitive.Title>
                {description && (
                  <DialogPrimitive.Description className="text-xs text-muted-foreground mt-0.5">
                    {description}
                  </DialogPrimitive.Description>
                )}
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground rounded-sm"
              aria-label="Close dialog"
            >
              <GoogleIcon name="close" className="text-sm" />
            </Button>
          </div>

          {/* Scrollable Body Content */}
          <div className="flex-1 overflow-y-auto px-5 py-4 min-h-0">
            {children}
          </div>

          {/* Action Footer */}
          {footer && (
            <div className="border-t border-border px-5 py-2.5 bg-card/80 shrink-0 flex items-center justify-end gap-2">
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

