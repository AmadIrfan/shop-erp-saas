"use client";

import * as React from "react";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SetupStepProps } from "../types";
import type { Currency } from "@/types/contracts";

export function StepCurrency({ values, setFieldValue, dbCurrencies }: SetupStepProps) {
  const handleSelect = (currency: Currency) => {
    setFieldValue("currencyCode", currency.code);
    setFieldValue("currencySymbol", currency.symbol);
    const placement = currency.symbolPlacement === "SUFFIX" ? "SUFFIX" : "PREFIX";
    setFieldValue("symbolPlacement", placement);
    setFieldValue("decimalPlaces", currency.decimalPlaces);
  };

  const currSym = values.currencySymbol || "$";
  const isPrefix = values.symbolPlacement === "PREFIX";
  const decimals = values.decimalPlaces ?? 2;
  const sampleAmount = (2450).toFixed(decimals);
  const formattedSample = isPrefix ? `${currSym} ${sampleAmount}` : `${sampleAmount} ${currSym}`;

  return (
    <div className="space-y-5 animate-in fade-in-50 duration-300">
      <div className="space-y-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
          <GoogleIcon name="payments" className="text-primary text-base" />
          <span>Currencies & Number Formats</span>
          <span className="text-destructive font-bold text-sm">*</span>
        </h3>
        <p className="text-[11px] text-muted-foreground">
          Select operating currency from database. Formatting rules and symbols are configured automatically.
        </p>
      </div>

      {/* Database Currency Cards Grid */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-foreground">Active Database Currencies</span>
          <span className="text-[10px] text-muted-foreground font-mono">{dbCurrencies.length} Loaded</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {dbCurrencies.map((curr) => {
            const isSelected = values.currencyCode === curr.code;
            return (
              <Button
                type="button"
                variant={isSelected ? "default" : "outline"}
                key={curr.code}
                onClick={() => handleSelect(curr)}
                className={`p-3 h-auto rounded-md text-xs text-left flex flex-col items-start justify-start transition-all ${
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                    : "bg-card text-muted-foreground border-border hover:text-foreground hover:bg-accent/40"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-bold text-foreground text-sm">{curr.code}</span>
                  <span className="font-mono font-bold text-primary text-sm">{curr.symbol}</span>
                </div>
                <span className="text-[10px] text-muted-foreground truncate block mt-1 w-full text-left">
                  {curr.name}
                </span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Format Rules Panel */}
      <div className="p-4 rounded-md border border-border bg-card space-y-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <GoogleIcon name="tune" className="text-primary text-base" />
            <span className="text-xs font-semibold text-foreground">
              Format Rules for {values.currencyCode} ({values.currencySymbol})
            </span>
          </div>
          <Badge variant="outline" className="text-[10px] rounded-sm font-mono">
            DB: {values.currencyCode}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-foreground block">Symbol Placement</span>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={values.symbolPlacement === "PREFIX" ? "default" : "outline"}
                size="sm"
                onClick={() => setFieldValue("symbolPlacement", "PREFIX")}
                className="text-xs h-9 rounded-md"
              >
                Prefix ({values.currencySymbol}100)
              </Button>
              <Button
                type="button"
                variant={values.symbolPlacement === "SUFFIX" ? "default" : "outline"}
                size="sm"
                onClick={() => setFieldValue("symbolPlacement", "SUFFIX")}
                className="text-xs h-9 rounded-md"
              >
                Suffix (100 {values.currencySymbol})
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-foreground block">Decimal Precision</span>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={values.decimalPlaces === 2 ? "default" : "outline"}
                size="sm"
                onClick={() => setFieldValue("decimalPlaces", 2)}
                className="text-xs h-9 rounded-md"
              >
                2 Decimals (.00)
              </Button>
              <Button
                type="button"
                variant={values.decimalPlaces === 0 ? "default" : "outline"}
                size="sm"
                onClick={() => setFieldValue("decimalPlaces", 0)}
                className="text-xs h-9 rounded-md"
              >
                0 Decimals (Round)
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Retail Price Display Preview */}
      <div className="p-3.5 rounded-md bg-muted/40 border border-border text-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GoogleIcon name="receipt" className="text-muted-foreground text-lg" />
          <span className="text-muted-foreground font-medium">POS Terminal & Receipt Price Preview:</span>
        </div>
        <span className="font-mono text-base font-bold text-primary">
          {formattedSample}
        </span>
      </div>
    </div>
  );
}
