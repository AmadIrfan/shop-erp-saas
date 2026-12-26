"use client";

import React from "react";
import { DynamicIcon } from "./app-icon";
import { GoogleIcon } from "./google-icon";
import { Button } from "./button";
import { cn } from "../lib/utils";

export type ToastVariant = "success" | "error" | "warning" | "info" | "loading";

export interface CustomToastProps {
  id: string | number;
  variant: ToastVariant;
  message: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  onDismiss: () => void;
}

const VARIANT_CONFIG: Record<
  ToastVariant,
  {
    icon: string;
    iconClass: string;
    borderClass: string;
  }
> = {
  success: {
    icon: "check_circle",
    iconClass: "text-emerald-500 bg-emerald-500/10",
    borderClass: "border-l-4 border-l-emerald-500",
  },
  error: {
    icon: "error",
    iconClass: "text-destructive bg-destructive/10",
    borderClass: "border-l-4 border-l-destructive",
  },
  warning: {
    icon: "warning",
    iconClass: "text-amber-500 bg-amber-500/10",
    borderClass: "border-l-4 border-l-amber-500",
  },
  info: {
    icon: "info",
    iconClass: "text-sky-500 bg-sky-500/10",
    borderClass: "border-l-4 border-l-sky-500",
  },
  loading: {
    icon: "progress_activity",
    iconClass: "text-primary bg-primary/10 animate-spin",
    borderClass: "border-l-4 border-l-primary",
  },
};

export function CustomToast({
  variant,
  message,
  description,
  action,
  onDismiss,
}: CustomToastProps) {
  const config = VARIANT_CONFIG[variant] || VARIANT_CONFIG.info;

  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 w-full max-w-md p-3 rounded-md bg-card border border-border shadow-xl transition-all duration-200 select-none",
        config.borderClass
      )}
    >
      <div
        className={cn(
          "w-7 h-7 rounded-sm flex items-center justify-center shrink-0 mt-0.5",
          config.iconClass
        )}
      >
        <DynamicIcon name={config.icon} className="text-base" />
      </div>

      <div className="flex-1 min-w-0 pr-1">
        <h5 className="text-xs font-semibold text-foreground tracking-tight leading-snug">
          {message}
        </h5>
        {description && (
          <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
            {description}
          </p>
        )}
        {action && (
          <div className="mt-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                action.onClick();
                onDismiss();
              }}
              className="h-6 px-2 text-[10px] font-semibold rounded-sm"
            >
              {action.label}
            </Button>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-muted-foreground/60 hover:text-foreground transition-colors p-0.5 rounded-sm shrink-0 cursor-pointer"
      >
        <GoogleIcon name="close" className="text-sm" />
      </button>
    </div>
  );
}

