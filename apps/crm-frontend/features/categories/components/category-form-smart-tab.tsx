"use client";

import React from "react";
import { useFormikContext } from "formik";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { HARDWARE_TAXONOMY_SUGGESTIONS, type TaxonomySuggestion } from "../constants";
import type { CategoryFormValues } from "../types";

export interface CategoryFormSmartTabProps {
  categoryId?: string;
  onImportSubcategories?: (subcategories: unknown[]) => Promise<boolean>;
}

export function CategoryFormSmartTab({
  categoryId,
  onImportSubcategories,
}: CategoryFormSmartTabProps) {
  const { setFieldValue } = useFormikContext<CategoryFormValues>();
  const [importingKey, setImportingKey] = React.useState<string | null>(null);

  const handleApplyPreset = (preset: TaxonomySuggestion) => {
    setFieldValue("name", preset.categoryName);
    const slugVal = preset.categoryName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setFieldValue("slug", slugVal);
    setFieldValue("searchKeywords", preset.keywords);
    setFieldValue("defaultTaxRate", preset.defaultTaxRate);
    setFieldValue("defaultMarkupPercent", preset.defaultMarkupPercent);
  };

  const handleBatchImport = async (preset: TaxonomySuggestion) => {
    if (!categoryId || !onImportSubcategories) return;
    setImportingKey(preset.key);
    await onImportSubcategories(preset.subcategories);
    setImportingKey(null);
  };

  return (
    <div className="space-y-4 py-2">
      <div className="border border-border p-3 rounded-md bg-muted/20">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <GoogleIcon name="auto_awesome" className="text-primary text-sm" />
          <span>Amazon-Style Industry Taxonomy Templates</span>
        </div>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          Select standard hardware industry templates to pre-load trade keywords, standard subcategory hierarchies, profit margins, and specification facets with a single click.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {HARDWARE_TAXONOMY_SUGGESTIONS.map((preset) => (
          <div
            key={preset.key}
            className="border border-border rounded-md p-3 bg-card space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-foreground">
                  {preset.categoryName}
                </span>
                <Badge variant="outline" className="text-[10px] font-mono">
                  {preset.subcategories.length} Subcategories
                </Badge>
                <Badge variant="secondary" className="text-[10px]">
                  Markup: {preset.defaultMarkupPercent}%
                </Badge>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleApplyPreset(preset)}
                >
                  <GoogleIcon name="input" className="text-xs" />
                  <span>Apply Defaults</span>
                </Button>

                {categoryId && onImportSubcategories && (
                  <Button
                    type="button"
                    size="sm"
                    disabled={importingKey === preset.key}
                    onClick={() => handleBatchImport(preset)}
                  >
                    <GoogleIcon name="library_add" className="text-xs" />
                    <span>
                      {importingKey === preset.key
                        ? "Importing..."
                        : "Import Hierarchy"}
                    </span>
                  </Button>
                )}
              </div>
            </div>

            {/* Keyword badges */}
            <div className="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground">
              <span className="font-semibold text-foreground">Keywords:</span>
              {preset.keywords.map((kw) => (
                <span
                  key={kw}
                  className="bg-muted px-1.5 py-0.5 rounded-sm font-mono text-[10px]"
                >
                  {kw}
                </span>
              ))}
            </div>

            {/* Subcategory list preview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 border-t border-border/50">
              {preset.subcategories.map((sub) => (
                <div
                  key={sub.slug}
                  className="flex items-center justify-between text-xs p-1.5 bg-muted/30 rounded-sm"
                >
                  <div className="flex items-center gap-1.5">
                    <DynamicIcon
                      name={sub.icon || "subdirectory_arrow_right"}
                      className="text-primary text-xs"
                    />
                    <span className="font-medium text-foreground">{sub.name}</span>
                  </div>
                  {sub.attributeSchema && (
                    <span className="text-[10px] text-muted-foreground font-mono">
                      {sub.attributeSchema.length} specs
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

