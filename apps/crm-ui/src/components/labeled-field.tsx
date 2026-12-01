"use client";

import * as React from "react";
import { Label } from "./label";
import { cn } from "../lib/utils";

export interface LabeledFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  optional?: boolean;
  description?: string;
  error?: string;
  labelAction?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function LabeledField({
  label,
  htmlFor,
  required,
  optional,
  description,
  error,
  labelAction,
  className,
  children,
}: LabeledFieldProps) {
  return (
    <div className={cn("space-y-1.5 w-full", className)}>
      <div className="flex items-center justify-between gap-2 min-h-4">
        <Label
          htmlFor={htmlFor}
          className={cn("flex items-center gap-1 text-xs font-semibold text-foreground", error && "text-destructive")}
        >
          <span>{label}</span>
          {required && (
            <span className="text-destructive font-bold text-sm leading-none" aria-hidden="true">
              *
            </span>
          )}
          {!required && optional && (
            <span className="text-[10px] font-normal text-muted-foreground">(Optional)</span>
          )}
        </Label>
        {labelAction && <div className="shrink-0">{labelAction}</div>}
      </div>
      {children}
      {description && !error && (
        <p className="text-[11px] text-muted-foreground leading-tight">{description}</p>
      )}
      {error && (
        <p className="text-[11px] text-destructive font-medium leading-tight">{error}</p>
      )}
    </div>
  );
}
