import * as React from "react";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { FormikInput } from "@/components/ui/formik-field";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Badge } from "@/components/ui/badge";
import { StoreIdentityFields } from "./store-identity-fields";
import { CustomVerticalFields } from "./custom-vertical-fields";
import type { SetupStepProps } from "../types";

export function StepStoreProfile({
  values,
  setFieldValue,
  dbCurrencies,
  dbCountries,
  dbIndustryTemplates,
}: SetupStepProps) {
  const selectedCountry = dbCountries.find((c) => c.isoCode === values.countryCode);

  const countryOptions = React.useMemo(() => {
    if (dbCountries.length === 0) {
      return [{ value: "PK", label: "Pakistan (+92) · Default: PKR" }];
    }
    return dbCountries.map((c) => ({
      value: c.isoCode,
      label: `${c.name} (${c.phoneCode}) · Default: ${c.defaultCurrencyCode}`,
    }));
  }, [dbCountries]);

  const handleCountryChange = (countryIso: string) => {
    setFieldValue("countryCode", countryIso);
    const foundCountry = dbCountries.find((c) => c.isoCode === countryIso);
    if (foundCountry) {
      const matched = dbCurrencies.find((cur) => cur.code === foundCountry.defaultCurrencyCode);
      if (matched) {
        setFieldValue("currencyCode", matched.code);
        setFieldValue("currencySymbol", matched.symbol);
        setFieldValue("symbolPlacement", matched.symbolPlacement === "SUFFIX" ? "SUFFIX" : "PREFIX");
        setFieldValue("decimalPlaces", matched.decimalPlaces);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Store Brand & Identity */}
      <StoreIdentityFields values={values} setFieldValue={setFieldValue} />

      {/* 2. Business Vertical Selection */}
      <div className="space-y-3 border-t border-border/60 pt-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-2">
          <div className="flex items-center gap-2">
            <GoogleIcon name="category" className="text-primary text-base" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Select Business Vertical & Category Template *
            </h3>
          </div>
          <Badge variant="secondary" className="text-[10px] font-mono rounded-sm">
            {dbIndustryTemplates.length + 1} Options
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {dbIndustryTemplates.map((preset) => {
            const isSelected = values.industryType === preset.code;
            return (
              <Button
                key={preset.code}
                type="button"
                variant={isSelected ? "secondary" : "outline"}
                onClick={() => setFieldValue("industryType", preset.code)}
                className={`h-auto p-3.5 rounded-md border text-left flex flex-col items-start justify-start whitespace-normal transition-all select-none relative cursor-pointer ${
                  isSelected
                    ? "bg-primary/10 border-primary ring-2 ring-primary shadow-xs"
                    : "bg-card border-border hover:bg-accent/40 hover:border-primary/40"
                }`}
              >
                {isSelected && (
                  <div className="absolute top-2.5 right-2.5 text-primary">
                    <GoogleIcon name="check_circle" className="text-base" />
                  </div>
                )}
                <div className="flex items-center gap-2 mb-1.5 w-full pr-5 select-none pointer-events-none">
                  <div
                    className={`h-7 w-7 rounded-sm flex items-center justify-center shrink-0 ${
                      isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <DynamicIcon name={preset.icon || "construction"} className="text-base" />
                  </div>
                  <span className="text-xs font-bold text-foreground truncate select-none pointer-events-none">
                    {preset.name}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed font-normal select-none pointer-events-none">
                  {preset.description}
                </p>
              </Button>
            );
          })}

          {/* Custom Vertical Option */}
          <Button
            type="button"
            variant={values.industryType === "CUSTOM" ? "secondary" : "outline"}
            onClick={() => setFieldValue("industryType", "CUSTOM")}
            className={`h-auto p-3.5 rounded-md border text-left flex flex-col items-start justify-start whitespace-normal transition-all select-none relative cursor-pointer ${
              values.industryType === "CUSTOM"
                ? "bg-primary/10 border-primary ring-2 ring-primary shadow-xs"
                : "bg-card border-border hover:bg-accent/40 hover:border-primary/40"
            }`}
          >
            {values.industryType === "CUSTOM" && (
              <div className="absolute top-2.5 right-2.5 text-primary">
                <GoogleIcon name="check_circle" className="text-base" />
              </div>
            )}
            <div className="flex items-center gap-2 mb-1.5 w-full pr-5 select-none pointer-events-none">
              <div
                className={`h-7 w-7 rounded-sm flex items-center justify-center shrink-0 ${
                  values.industryType === "CUSTOM"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <GoogleIcon name="tune" className="text-base" />
              </div>
              <span className="text-xs font-bold text-foreground truncate select-none pointer-events-none">
                Other / Custom Vertical
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed font-normal select-none pointer-events-none">
              Specify custom store trade, inventory niche, and product departments
            </p>
          </Button>
        </div>

        {values.industryType === "CUSTOM" && <CustomVerticalFields />}
      </div>

      {/* 3. Regional & Contact Information */}
      <div className="space-y-3 border-t border-border/60 pt-4">
        <div className="flex items-center gap-2 border-b border-border/60 pb-2">
          <GoogleIcon name="public" className="text-primary text-base" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Operating Region & Official Contact *
          </h3>
        </div>

        <CustomSelect
          label="Operating Country / Currency Region (From Database) *"
          options={countryOptions}
          value={values.countryCode}
          onChange={handleCountryChange}
          placeholder="Select country..."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormikInput
            name="phone"
            label={`Shop Phone / WhatsApp (${selectedCountry?.phoneCode || "+92"}) *`}
            placeholder="0300 1234567"
          />
          <FormikInput
            name="email"
            type="email"
            label="Shop Official Email (Optional)"
            placeholder="pos@shop.pk"
          />
        </div>

        <FormikInput
          name="taxRegistrationNumber"
          label="Sales Tax NTN / STRN (Optional)"
          placeholder="1234567-8"
        />
      </div>
    </div>
  );
}
