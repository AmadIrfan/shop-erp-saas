"use client";

import React from "react";
import { CustomSelect } from "@/components/ui/custom-select";
import { LabeledField } from "@/components/ui/labeled-field";
import { fetchCustomerTradespersonLinksAction } from "../actions/customer-actions";

export interface PosFinalizeTradespersonFieldProps {
  customerId?: string;
  value?: string;
  onChange: (tradespersonId?: string) => void;
}

export function PosFinalizeTradespersonField({
  customerId,
  value,
  onChange,
}: PosFinalizeTradespersonFieldProps) {
  const [options, setOptions] = React.useState<Array<{ value: string; label: string }>>([]);

  React.useEffect(() => {
    if (!customerId) return;
    let active = true;
    void fetchCustomerTradespersonLinksAction(customerId).then((res) => {
      if (!active || !res.success || !res.data) return;
      const list =
        res.data.linkedTradespeople.length > 0
          ? res.data.linkedTradespeople
          : res.data.availableTradespeople;
      setOptions(
        list.map((tp) => ({
          value: tp.id,
          label: `${tp.name} (${tp.tradeSpecialty || "CONTRACTOR"})`,
        }))
      );
    });
    return () => {
      active = false;
    };
  }, [customerId]);

  if (!customerId || options.length === 0) return null;

  return (
    <LabeledField label="Brought / Ordered By (Carpenter / Contractor)" optional>
      <CustomSelect
        value={value || ""}
        options={[{ value: "", label: "Direct by Customer (None)" }, ...options]}
        onChange={(v) => onChange(v || undefined)}
      />
    </LabeledField>
  );
}
