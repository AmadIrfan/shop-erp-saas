import type { PaymentMethodFormValues, TaxRuleFormValues } from "../types/finance-config.types";

export const INITIAL_TAX_RULE_FORM: TaxRuleFormValues = {
  name: "",
  rate: "0",
  isInclusive: false,
  isDefault: false,
};

export const TAX_MODE_OPTIONS = [
  { value: "EXCLUSIVE", label: "Tax Exclusive (Added at Checkout)" },
  { value: "INCLUSIVE", label: "Tax Inclusive (Included in Price)" },
];

export const INITIAL_PAYMENT_METHOD_FORM: PaymentMethodFormValues = {
  code: "",
  displayName: "",
  icon: "payments",
  isEnabled: true,
  allowsChange: false,
  requiresReference: false,
  requiresCustomerReference: false,
  surchargePercentage: "0",
  minTransactionAmount: "0",
  displayOrder: 1,
};
