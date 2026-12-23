"use client";

import * as React from "react";
import { parsePhoneNumberFromString, getCountryCallingCode, type CountryCode } from "libphonenumber-js";
import { Input } from "./input";
import { LabeledField } from "./labeled-field";
import { CustomSelect } from "./custom-select";
import { GoogleIcon } from "./google-icon";
import { cn } from "../lib/utils";

const COUNTRY_OPTIONS: Array<{ value: CountryCode; label: string }> = [
  { value: "PK", label: "PK +92" },
  { value: "AE", label: "AE +971" },
  { value: "SA", label: "SA +966" },
  { value: "GB", label: "GB +44" },
  { value: "US", label: "US +1" },
  { value: "CA", label: "CA +1" },
  { value: "TR", label: "TR +90" },
  { value: "IN", label: "IN +91" },
];

export interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  defaultCountry?: string;
  label?: string;
  required?: boolean;
  optional?: boolean;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function PhoneInput({
  value,
  onChange,
  defaultCountry = "PK",
  label,
  required,
  optional,
  placeholder = "3XX-XXXXXXX",
  error,
  disabled,
  className,
}: PhoneInputProps) {
  const initialCountry = (COUNTRY_OPTIONS.some((c) => c.value === defaultCountry) ? defaultCountry : "PK") as CountryCode;
  const [state, setState] = React.useState<{ country: CountryCode }>({ country: initialCountry });

  const parsed = value.trim() ? parsePhoneNumberFromString(value.trim(), state.country) : undefined;
  const isValid = parsed ? parsed.isValid() : true;
  const dialCode = `+${getCountryCallingCode(state.country)}`;

  const handleTextChange = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed.startsWith("+")) {
      const intl = parsePhoneNumberFromString(trimmed);
      if (intl?.country && COUNTRY_OPTIONS.some((c) => c.value === intl.country)) {
        setState({ country: intl.country });
      }
      if (intl?.isValid()) {
        onChange(intl.number);
        return;
      }
    }
    const noLeadingZero = trimmed.startsWith("0") ? trimmed.replace(/^0+/, "") : trimmed;
    const attempt = parsePhoneNumberFromString(noLeadingZero, state.country);
    if (attempt?.isValid()) {
      onChange(attempt.number);
    } else {
      onChange(raw);
    }
  };

  const control = (
    <div className={cn("flex items-center gap-2 w-full", className)}>
      <div className="w-28 shrink-0">
        <CustomSelect
          value={state.country}
          options={COUNTRY_OPTIONS}
          searchable={false}
          triggerClassName="h-9 text-xs font-mono"
          disabled={disabled}
          onChange={(v) => setState({ country: v as CountryCode })}
        />
      </div>
      <div className="relative flex-1">
        <Input
          type="tel"
          value={value}
          disabled={disabled}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder={`${dialCode} ${placeholder}`}
          className={cn("h-9 font-mono text-xs pr-8", !isValid && value.trim() && "border-destructive")}
        />
        {value.trim() && (
          <GoogleIcon
            name={isValid ? "check_circle" : "error_outline"}
            className={cn(
              "text-sm absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none",
              isValid ? "text-emerald-600" : "text-destructive"
            )}
          />
        )}
      </div>
    </div>
  );

  if (!label) return control;

  const validationError = error || (!isValid && value.trim() ? `Enter a valid ${state.country} phone number` : undefined);
  return (
    <LabeledField label={label} required={required} optional={optional} error={validationError}>
      {control}
    </LabeledField>
  );
}
