"use client";

import * as React from "react";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormikInput } from "@/components/ui/formik-field";
import type { SetupFormValues } from "../types";

export interface StoreIdentityFieldsProps {
  values: SetupFormValues;
  setFieldValue: <K extends keyof SetupFormValues>(
    field: K,
    value: SetupFormValues[K],
    shouldValidate?: boolean
  ) => void;
}

export function StoreIdentityFields({ values, setFieldValue }: StoreIdentityFieldsProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const filePath = (file as unknown as { path?: string }).path || file.name;
      setFieldValue("storeLogoPath", filePath);
      setFieldValue("appIcon", filePath);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <div className="flex items-center gap-2">
          <GoogleIcon name="storefront" className="text-primary text-base" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Store & Branch Details
          </h3>
        </div>
        <Badge variant="outline" className="text-[10px] rounded-sm font-mono">
          Identity
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <FormikInput
          name="storeName"
          label="Store / Shop Name *"
          placeholder="e.g. THS - Tariq Hardware Store"
        />
        <FormikInput
          name="appName"
          label="App Display Name *"
          placeholder="Shop POS"
        />
        <FormikInput
          name="branchCode"
          label="Branch Identifier *"
          placeholder="MAIN-01"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <FormikInput
            name="address"
            label="Store Physical Location / Market Address *"
            placeholder="e.g. Shop #12, Liberty Market, Gulberg III, Lahore"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground flex items-center justify-between">
            <span>Store Logo Image</span>
            <span className="text-[10px] text-muted-foreground font-normal">From PC</span>
          </Label>
          <div className="flex items-center gap-2">
            <Input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoSelect}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="w-full text-xs h-9 gap-1.5 border-dashed border-border hover:border-primary truncate justify-start"
            >
              <GoogleIcon name="add_photo_alternate" className="text-sm shrink-0" />
              <span className="truncate">
                {values.storeLogoPath ? values.storeLogoPath.split(/[/\\]/).pop() : "Browse Logo..."}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

