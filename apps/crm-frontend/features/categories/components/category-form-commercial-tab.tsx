"use client";

import React, { useState } from "react";
import { useFormikContext } from "formik";
import { FormikInput } from "@/components/ui/formik-field";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Input } from "@/components/ui/input";
import type { CategoryFormValues } from "../types";

export function CategoryFormCommercialTab() {
  const { values, setFieldValue } = useFormikContext<CategoryFormValues>();
  const [keywordInput, setKeywordInput] = useState("");

  const handleAddKeyword = () => {
    const val = keywordInput.trim().toLowerCase();
    if (!val) return;
    const current = values.searchKeywords || [];
    if (!current.includes(val)) {
      setFieldValue("searchKeywords", [...current, val]);
    }
    setKeywordInput("");
  };

  const handleRemoveKeyword = (kwToRemove: string) => {
    const current = values.searchKeywords || [];
    setFieldValue(
      "searchKeywords",
      current.filter((k) => k !== kwToRemove)
    );
  };

  return (
    <div className="space-y-4 py-2">
      {/* Search Synonyms ("Amazon Search Terms") */}
      <div className="space-y-2 border border-border p-3 rounded-md bg-muted/20">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <GoogleIcon name="manage_search" className="text-primary text-sm" />
          <span>Catalog & POS Search Synonyms (Slang Terms)</span>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Enter local terms, trade slang, or alternate names (e.g. <em>&quot;saria&quot;</em> for Steel, <em>&quot;toti&quot;</em> for Bib Cocks). Customers or cashiers searching these terms will immediately surface this category and its products.
        </p>

        <div className="flex items-center gap-2">
          <Input
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddKeyword();
              }
            }}
            placeholder="Type synonym and press Enter (e.g. saria, toti, disc)..."
            className="h-8 text-xs flex-1"
          />
          <Button type="button" size="sm" variant="outline" onClick={handleAddKeyword}>
            <GoogleIcon name="add" className="text-xs" />
            <span>Add Synonym</span>
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1 min-h-[28px]">
          {(values.searchKeywords || []).map((kw) => (
            <Badge
              key={kw}
              variant="secondary"
              className="text-[11px] py-0.5 px-2 flex items-center gap-1 font-mono"
            >
              <span>{kw}</span>
              <button
                type="button"
                onClick={() => handleRemoveKeyword(kw)}
                className="hover:text-destructive transition-colors"
              >
                <GoogleIcon name="close" className="text-[10px]" />
              </button>
            </Badge>
          ))}
          {(!values.searchKeywords || values.searchKeywords.length === 0) && (
            <span className="text-[11px] text-muted-foreground italic">
              No synonyms added yet.
            </span>
          )}
        </div>
      </div>

      {/* Commercial Defaults */}
      <div className="border border-border p-3 rounded-md bg-muted/20 space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <GoogleIcon name="percent" className="text-primary text-sm" />
          <span>Pricing Margins & Tax Defaults</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FormikInput
            name="defaultMarkupPercent"
            label="Target Profit Markup %"
            placeholder="e.g. 20"
          />

          <FormikInput
            name="defaultTaxRate"
            label="Default Tax Rate (GST %)"
            placeholder="e.g. 18.00"
          />

          <FormikInput
            name="hsCode"
            label="HS Tariff Code (Customs / FBR)"
            placeholder="e.g. 7214.20"
          />
        </div>
      </div>
    </div>
  );
}
