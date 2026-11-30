"use client";

import * as React from "react";
import { useField } from "formik";
import { Label } from "./label";
import { CustomSelect, type SelectOption } from "./custom-select";
import { cn } from "../lib/utils";

export interface FormikSelectProps {
  name: string;
  options: SelectOption[];
  label?: string;
  labelAction?: React.ReactNode;
  placeholder?: string;
  description?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  triggerClassName?: string;
  id?: string;
}

export function FormikSelect({
  name,
  options,
  label,
  labelAction,
  placeholder,
  description,
  disabled = false,
  required,
  className,
  triggerClassName,
  id,
}: FormikSelectProps) {
  const [field, meta, helpers] = useField(name);
  const selectId = id || name;
  const hasError = Boolean(meta.touched && meta.error);

  const isRequired = required || (label && label.includes("*"));
  const cleanLabel = label ? label.replace(/\s*\*/g, "").trim() : "";

  return (
    <div className={cn("space-y-1.5 w-full", className)}>
      {label && (
        <div className="flex items-center justify-between gap-2 min-h-5">
          <Label
            htmlFor={selectId}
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

      <CustomSelect
        id={selectId}
        options={options}
        value={String(field.value ?? "")}
        onChange={(val) => helpers.setValue(val)}
        placeholder={placeholder}
        disabled={disabled}
        error={hasError ? meta.error : undefined}
        triggerClassName={triggerClassName}
      />

      {description && !hasError && (
        <p className="text-[11px] text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
