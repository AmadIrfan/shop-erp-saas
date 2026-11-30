import * as React from "react";
import { FormikInput } from "@/components/ui/formik-field";
import { GoogleIcon } from "@/components/ui/google-icon";

export function CustomVerticalFields() {
  return (
    <div className="p-4 rounded-md border border-primary/30 bg-primary/5 space-y-3 animate-in fade-in-50 duration-200">
      <div className="flex items-center gap-2 text-primary font-semibold text-xs">
        <GoogleIcon name="tune" className="text-base" />
        <span>Specify Custom Business Vertical Parameters</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormikInput
          name="customIndustryName"
          label="Custom Vertical Name *"
          placeholder="e.g. Paint & Glass House, Bakery & Sweets"
        />
        <FormikInput
          name="customIndustryDescription"
          label="Vertical Description (Optional)"
          placeholder="Short description of products and business line"
        />
      </div>
    </div>
  );
}

