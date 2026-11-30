"use client";

import * as React from "react";
import { useField } from "formik";
import { Label } from "./label";
import { Textarea, type TextareaProps } from "./textarea";
import { cn } from "../lib/utils";

export interface FormikTextareaProps extends TextareaProps {
  name: string;
  label?: string;
  description?: string;
  required?: boolean;
}

export function FormikTextarea({
  name,
  label,
  description,
  required,
  className,
  id,
  rows = 3,
  ...props
}: FormikTextareaProps) {
  const [field, meta] = useField(name);
  const inputId = id || name;
  const hasError = Boolean(meta.touched && meta.error);

  const isRequired = required || (label && label.includes("*"));
  const cleanLabel = label ? label.replace(/\s*\*/g, "").trim() : "";

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <Label
          htmlFor={inputId}
          className={cn("flex items-center gap-0.5 text-xs font-semibold", hasError && "text-destructive")}
        >
          <span>{cleanLabel}</span>
          {isRequired && (
            <span className="text-destructive font-bold text-sm leading-none" aria-hidden="true">
              *
            </span>
          )}
        </Label>
      )}

      <Textarea
        id={inputId}
        rows={rows}
        {...field}
        {...props}
        className={cn(
          hasError &&
            "border-destructive focus-visible:ring-destructive/30 focus-visible:border-destructive",
          className
        )}
      />

      {description && !hasError && (
        <p className="text-[11px] text-muted-foreground">{description}</p>
      )}

      {hasError && (
        <p className="text-[11px] text-destructive font-medium flex items-center gap-1">
          <span>{meta.error}</span>
        </p>
      )}
    </div>
  );
}

