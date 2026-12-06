export interface TaxRuleItem {
  id: string;
  name: string;
  rate: string;
  isInclusive: boolean;
  isDefault: boolean;
  isActive: boolean;
}

export interface CurrencyConfigItem {
  id: string;
  code: string;
  name: string;
  symbol: string;
  symbolPlacement: string;
  decimalPlaces: number;
  isDefault: boolean;
  isEnabled: boolean;
}

export interface PaymentMethodConfigItem {
  id: string;
  code: string;
  displayName: string;
  icon: string;
  isEnabled: boolean;
  allowsChange: boolean;
  requiresReference: boolean;
  requiresCustomerReference: boolean;
  surchargePercentage?: string | null;
  minTransactionAmount?: string | null;
  displayOrder: number;
}

export interface TaxRuleFormValues {
  name: string;
  rate: string;
  isInclusive: boolean;
  isDefault: boolean;
}

export interface PaymentMethodFormValues {
  code: string;
  displayName: string;
  icon: string;
  isEnabled: boolean;
  allowsChange: boolean;
  requiresReference: boolean;
  requiresCustomerReference: boolean;
  surchargePercentage: string;
  minTransactionAmount: string;
  displayOrder: number;
}

export interface TaxesCurrenciesState {
  taxRules: TaxRuleItem[];
  currencies: CurrencyConfigItem[];
  isTaxDialogOpen: boolean;
  editingTax: TaxRuleItem | null;
  isLoading: boolean;
}

export interface PaymentMethodsState {
  methods: PaymentMethodConfigItem[];
  isDialogOpen: boolean;
  editingMethod: PaymentMethodConfigItem | null;
  isLoading: boolean;
}
