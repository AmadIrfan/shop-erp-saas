"use client";

import * as React from "react";
import type {
  Currency,
  Country,
  PaymentMethod,
  IndustryTemplate,
  StockLocation,
  KeyboardShortcut,
  BackupConfiguration,
  SetupStep,
} from "@/types/contracts";
import { fetchSetupMetadata } from "@/app/setup/actions";

interface SetupMetadataState {
  dbSetupSteps: SetupStep[];
  dbCurrencies: Currency[];
  dbCountries: Country[];
  dbPaymentMethods: PaymentMethod[];
  dbIndustryTemplates: IndustryTemplate[];
  dbStockLocations: StockLocation[];
  dbKeyboardShortcuts: KeyboardShortcut[];
  dbBackupConfig: BackupConfiguration | null;
  isLoading: boolean;
}

const INITIAL_METADATA_STATE: SetupMetadataState = {
  dbSetupSteps: [],
  dbCurrencies: [],
  dbCountries: [],
  dbPaymentMethods: [],
  dbIndustryTemplates: [],
  dbStockLocations: [],
  dbKeyboardShortcuts: [],
  dbBackupConfig: null,
  isLoading: true,
};

export function useSetupMetadata() {
  const [state, setState] = React.useState<SetupMetadataState>(INITIAL_METADATA_STATE);

  React.useEffect(() => {
    let isMounted = true;

    async function loadMeta() {
      const meta = await fetchSetupMetadata();
      if (isMounted) {
        setState({
          dbSetupSteps: meta.setupSteps || [],
          dbCurrencies: meta.currencies || [],
          dbCountries: meta.countries || [],
          dbPaymentMethods: meta.paymentMethods || [],
          dbIndustryTemplates: meta.industryTemplates || [],
          dbStockLocations: meta.stockLocations || [],
          dbKeyboardShortcuts: meta.keyboardShortcuts || [],
          dbBackupConfig: meta.backupConfig || null,
          isLoading: false,
        });
      }
    }

    loadMeta();

    return () => {
      isMounted = false;
    };
  }, []);

  return state;
}
