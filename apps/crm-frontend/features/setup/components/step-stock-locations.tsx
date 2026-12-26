"use client";

import * as React from "react";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LocationAddForm } from "./location-form";
import type { SetupStepProps, StockLocationItem } from "../types";

const LOCATION_TYPES: Record<string, { label: string; icon: string }> = {
  FRONT_DISPLAY: { label: "Main Sales Counter / Front Display", icon: "shelves" },
  STORE_ROOM: { label: "Warehouse / Storage Godown", icon: "warehouse" },
  COLD_ROOM: { label: "Cold Room / Chiller", icon: "ac_unit" },
  BASEMENT: { label: "Basement Bulk Reserve", icon: "inventory_2" },
};

export function StepStockLocations({ values, setFieldValue }: SetupStepProps) {
  const [showAddForm, setShowAddForm] = React.useState(false);
  const locations = values.stockLocations || [];

  const handleAddLocation = (name: string, code: string, type: string) => {
    const newLocation: StockLocationItem = {
      code: code.toUpperCase(),
      name,
      type,
      isDefault: locations.length === 0,
      description: "Additional warehouse godown for inventory stock",
    };
    setFieldValue("stockLocations", [...locations, newLocation]);
    setShowAddForm(false);
  };

  const handleRemoveLocation = (indexToRemove: number) => {
    // Minimum 1 Godown + 1 Main Shop = at least 2 locations required
    if (locations.length <= 2) return;
    const updated = locations.filter((_, i) => i !== indexToRemove);
    if (locations[indexToRemove].isDefault && updated.length > 0) {
      updated[0].isDefault = true;
    }
    setFieldValue("stockLocations", updated);
  };

  const handleSetDefault = (indexToDefault: number) => {
    const updated = locations.map((loc, i) => ({
      ...loc,
      isDefault: i === indexToDefault,
    }));
    setFieldValue("stockLocations", updated);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <div className="flex items-center gap-2">
            <GoogleIcon name="warehouse" className="text-primary text-base" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Main Shop & Inventory Godowns *
            </h3>
          </div>
          <Badge variant="secondary" className="text-[10px] rounded-sm font-mono shrink-0">
            {locations.length} Locations Configured
          </Badge>
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed">
          Configure your retail shop and warehouse godowns. The POS manages sales at the main shop office while tracking inventory across all godowns.
        </p>

        <div className="space-y-2.5">
          {locations.map((loc, idx) => {
            const typeMeta = LOCATION_TYPES[loc.type] || LOCATION_TYPES.STORE_ROOM;
            const isShop = loc.isDefault;
            return (
              <div
                key={`${loc.code}-${idx}`}
                className={`p-3.5 rounded-md border transition-all flex items-center justify-between gap-3 ${
                  isShop
                    ? "bg-primary/5 border-primary/50 shadow-xs ring-1 ring-primary/20"
                    : "bg-card border-border hover:bg-accent/30"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-9 w-9 rounded-md flex items-center justify-center shrink-0 text-base ${
                      isShop ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <DynamicIcon name={isShop ? "storefront" : typeMeta.icon} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-foreground">{loc.name}</span>
                      <Badge variant="outline" className="text-[9px] font-mono rounded-sm py-0">
                        {loc.code}
                      </Badge>
                      {isShop && (
                        <Badge variant="default" className="text-[9px] rounded-sm py-0">
                          Main Billing Counter
                        </Badge>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {loc.description || typeMeta.label}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!isShop && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSetDefault(idx)}
                      className="text-[11px] h-7 px-2 text-muted-foreground hover:text-foreground"
                    >
                      Make Primary
                    </Button>
                  )}
                  {locations.length > 2 && !isShop && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveLocation(idx)}
                      className="text-destructive h-7 w-7 p-0 hover:bg-destructive/10"
                      title="Remove godown (minimum 1 required)"
                    >
                      <GoogleIcon name="delete" className="text-sm" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {showAddForm ? (
          <LocationAddForm
            onAdd={handleAddLocation}
            onCancel={() => setShowAddForm(false)}
            nextIndex={locations.length + 1}
            locationTypes={LOCATION_TYPES}
          />
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowAddForm(true)}
            className="text-xs border-dashed border-border hover:border-primary gap-1.5 w-full h-9"
          >
            <GoogleIcon name="add" className="text-sm" />
            <span>Add Another Godown / Warehouse</span>
          </Button>
        )}
      </div>
    </div>
  );
}
