"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { FormikInput } from "@/components/ui/formik-field";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import { uploadLocalMediaDataUrl } from "@/lib/media-upload";
import { CUSTOMER_TIER_OPTIONS } from "../constants";
import type { CustomerFormValues } from "../types";

export interface CustomerIdentityCardProps {
  values: CustomerFormValues;
  setFieldValue: (field: string, value: unknown) => Promise<unknown> | void;
}

export function CustomerIdentityCard({ values, setFieldValue }: CustomerIdentityCardProps) {
  const fileRef = React.useRef<HTMLInputElement | null>(null);

  return (
    <Card className="p-3.5 bg-card border-border rounded-md space-y-3">
      <div className="flex flex-wrap items-center gap-3 pb-3 border-b border-border/60">
        <Avatar className="h-12 w-12 rounded-full border border-border shrink-0">
          {values.imageUrl ? <AvatarImage src={values.imageUrl} alt={values.name || "Customer"} /> : null}
          <AvatarFallback className="text-xs font-bold">{(values.name || "CU").slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-[220px]">
          <FormikInput name="imageUrl" label="Profile Photo URL" placeholder="https://... or upload local image" />
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = async () => {
              if (typeof reader.result === "string") {
                const savedUrl = await uploadLocalMediaDataUrl(reader.result, "customers");
                if (savedUrl) void setFieldValue("imageUrl", savedUrl);
              }
            };
            reader.readAsDataURL(file);
          }}
        />
        <div className="flex items-center gap-1.5 pt-4">
          <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <GoogleIcon name="upload" className="text-sm" /><span>Upload Photo</span>
          </Button>
          {values.imageUrl && (
            <Button type="button" variant="ghost" size="sm" onClick={() => void setFieldValue("imageUrl", "")}>Remove</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <FormikInput name="name" label="Customer Name" required placeholder="Full legal or business name" />
        <FormikInput name="cnic" label="National ID (CNIC)" placeholder="XXXXX-XXXXXXX-X" className="font-mono" />
        <OptionButtonGroup label="Customer Tier" value={values.tier} options={CUSTOMER_TIER_OPTIONS} onChange={(v) => void setFieldValue("tier", v)} />
      </div>
    </Card>
  );
}
