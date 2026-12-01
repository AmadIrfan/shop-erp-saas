"use client";

import * as React from "react";
import { Button } from "./button";
import { GoogleIcon } from "./google-icon";
import { LabeledField } from "./labeled-field";
import { cn } from "../lib/utils";

export interface ButtonOptionItem<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  icon?: string;
  badge?: string;
  disabled?: boolean;
}

export interface OptionButtonGroupProps<T extends string = string> {
  label?: string;
  required?: boolean;
  optional?: boolean;
  description?: string;
  error?: string;
  value: T;
  options: Array<ButtonOptionItem<T>>;
  onChange: (value: T) => void;
  columns?: 2 | 3 | 4;
  className?: string;
}

export function OptionButtonGroup<T extends string = string>({
  label,
  required,
  optional,
  description,
  error,
  value,
  options,
  onChange,
  columns,
  className,
}: OptionButtonGroupProps<T>) {
  const colCount = columns || (options.length <= 2 ? 2 : options.length === 3 ? 3 : 2);
  const gridClass =
    colCount === 3
      ? "grid-cols-1 sm:grid-cols-3"
      : colCount === 4
        ? "grid-cols-2 sm:grid-cols-4"
        : "grid-cols-1 sm:grid-cols-2";

  const content = (
    <div className={cn("grid gap-2", gridClass, className)}>
      {options.map((opt) => {
        const isSelected = value === opt.value;
        return (
          <Button
            key={opt.value}
            type="button"
            variant={isSelected ? "default" : "outline"}
            size="sm"
            disabled={opt.disabled}
            onClick={() => onChange(opt.value)}
            className="h-auto py-2 px-2.5 flex flex-col items-start justify-start gap-0.5 text-left whitespace-normal"
          >
            <div className="w-full flex items-center justify-between gap-1.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold">
                {opt.icon && <GoogleIcon name={opt.icon} className="text-sm shrink-0" />}
                <span>{opt.label}</span>
              </span>
              {opt.badge && (
                <span className="text-[10px] font-mono opacity-80">{opt.badge}</span>
              )}
            </div>
            {opt.description && (
              <span className={cn("text-[10px] leading-tight font-normal", isSelected ? "opacity-90" : "text-muted-foreground")}>
                {opt.description}
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );

  if (!label) return content;

  return (
    <LabeledField label={label} required={required} optional={optional} description={description} error={error}>
      {content}
    </LabeledField>
  );
}
