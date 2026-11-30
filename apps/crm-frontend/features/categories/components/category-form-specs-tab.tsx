"use client";

import React, { useState } from "react";
import { useFormikContext } from "formik";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Input } from "@/components/ui/input";
import { CustomSelect } from "@/components/ui/custom-select";
import type { CategoryFormValues, CategoryAttributeDefinition } from "../types";

const ATTRIBUTE_TYPES = [
  { value: "text", label: "Text / String" },
  { value: "number", label: "Numeric / Measurement" },
  { value: "select", label: "Dropdown Options" },
];

export function CategoryFormSpecsTab() {
  const { values, setFieldValue } = useFormikContext<CategoryFormValues>();
  const [newAttrName, setNewAttrName] = useState("");
  const [newAttrType, setNewAttrType] = useState<"text" | "number" | "select">("text");
  const [newAttrOptions, setNewAttrOptions] = useState("");
  const [isRequired, setIsRequired] = useState(false);

  const handleAddAttribute = () => {
    const name = newAttrName.trim();
    if (!name) return;

    const options =
      newAttrType === "select"
        ? newAttrOptions
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;

    const newAttr: CategoryAttributeDefinition = {
      name,
      type: newAttrType,
      options,
      isRequired,
    };

    const current = values.attributeSchema || [];
    setFieldValue("attributeSchema", [...current, newAttr]);

    setNewAttrName("");
    setNewAttrType("text");
    setNewAttrOptions("");
    setIsRequired(false);
  };

  const handleRemoveAttribute = (index: number) => {
    const current = values.attributeSchema || [];
    setFieldValue(
      "attributeSchema",
      current.filter((_, i) => i !== index)
    );
  };

  return (
    <div className="space-y-4 py-2">
      <div className="border border-border p-3 rounded-md bg-muted/20 space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <GoogleIcon name="tune" className="text-primary text-sm" />
          <span>Product Dynamic Specification Schema</span>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Define attributes products in this vertical must have (e.g. <em>Density, Length, Diameter, Material</em>). When creating products in this category, these form fields render automatically.
        </p>

        {/* Add Attribute Row */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end pt-1">
          <div>
            <label className="text-[11px] font-medium text-foreground block mb-1">
              Field Name
            </label>
            <Input
              value={newAttrName}
              onChange={(e) => setNewAttrName(e.target.value)}
              placeholder="e.g. Density / Diameter"
              className="h-8 text-xs"
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-foreground block mb-1">
              Data Type
            </label>
            <CustomSelect
              value={newAttrType}
              onChange={(v) => setNewAttrType(v as "text" | "number" | "select")}
              options={ATTRIBUTE_TYPES}
              triggerClassName="h-8 text-xs"
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-foreground block mb-1">
              Options (if Dropdown)
            </label>
            <Input
              value={newAttrOptions}
              onChange={(e) => setNewAttrOptions(e.target.value)}
              placeholder="Comma separated: D-28, D-32"
              disabled={newAttrType !== "select"}
              className="h-8 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleAddAttribute}
              className="h-8 text-xs"
            >
              <GoogleIcon name="add" className="text-xs" />
              <span>Add Field</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Defined Attributes List */}
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-foreground flex items-center gap-1.5">
          <GoogleIcon name="list" className="text-primary text-xs" />
          <span>Configured Attributes ({values.attributeSchema?.length || 0})</span>
        </div>

        {(!values.attributeSchema || values.attributeSchema.length === 0) ? (
          <div className="text-center py-6 border border-dashed border-border rounded-md text-xs text-muted-foreground">
            No dynamic attributes configured yet. Products will use standard catalog fields.
          </div>
        ) : (
          <div className="space-y-1.5">
            {values.attributeSchema.map((attr, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2 border border-border rounded-md bg-card text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">{attr.name}</span>
                  <Badge variant="outline" className="text-[10px] font-mono uppercase">
                    {attr.type}
                  </Badge>
                  {attr.options && attr.options.length > 0 && (
                    <span className="text-[11px] text-muted-foreground font-mono">
                      [{attr.options.join(", ")}]
                    </span>
                  )}
                  {attr.isRequired && (
                    <Badge variant="destructive" className="text-[10px]">
                      Required
                    </Badge>
                  )}
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveAttribute(idx)}
                  className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                >
                  <GoogleIcon name="delete" className="text-xs" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

