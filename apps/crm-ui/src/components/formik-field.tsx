"use client";

import * as React from "react";
import { useField } from "formik";
import { Label } from "./label";
import { Input, type InputProps } from "./input";
import { GoogleIcon } from "./google-icon";
import { cn } from "../lib/utils";

export interface FormikInputProps extends InputProps {
  name: string;
  label?: string;
  labelAction?: React.ReactNode;
  description?: string;
  required?: boolean;
}

export function FormikInput({
  name,
  label,
  labelAction,
  description,
  required,
  className,
  id,
  ...props
}: FormikInputProps) {
  const [field, meta] = useField(name);
  const inputId = id || name;
  const hasError = Boolean(meta.touched && meta.error);

  const isRequired = required || (label && label.includes("*"));
  const cleanLabel = label ? label.replace(/\s*\*/g, "").trim() : "";

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <div className="flex items-center justify-between gap-2 min-h-5">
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
          {labelAction}
        </div>
      )}

      <Input
        id={inputId}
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
        <div className="flex items-center gap-1 text-[11px] text-destructive animate-in fade-in-0 slide-in-from-top-1">
          <GoogleIcon name="error" className="text-xs shrink-0" />
          <span>{meta.error}</span>
        </div>
      )}
    </div>
  );
}

export { FormikError } from "./formik-error";
