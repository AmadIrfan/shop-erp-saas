"use client";

import * as React from "react";
import { useField } from "formik";
import { GoogleIcon } from "./google-icon";

export interface FormikErrorProps {
  name: string;
}

export function FormikError({ name }: FormikErrorProps) {
  const [, meta] = useField(name);
  if (!meta.touched || !meta.error) return null;

  return (
    <div className="flex items-center gap-1 text-[11px] text-destructive mt-1">
      <GoogleIcon name="error" className="text-xs shrink-0" />
      <span>{meta.error}</span>
    </div>
  );
}
