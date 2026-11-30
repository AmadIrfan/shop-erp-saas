export interface KeyboardShortcutItem {
  id: string;
  storeId?: string | null;
  actionCode: string;
  actionName: string;
  keyCombination: string;
  category: "GENERAL" | "BILLING" | "NAVIGATION" | "TENDERS" | "FORMS";
  isEnabled: boolean;
  displayOrder: number;
}

export interface ShortcutsContextValue {
  shortcuts: KeyboardShortcutItem[];
  isLoading: boolean;
  isDialogOpen: boolean;
  openShortcutsDialog: () => void;
  closeShortcutsDialog: () => void;
  getShortcutKey: (actionCode: string) => string;
  updateShortcut: (
    id: string,
    updates: { keyCombination?: string; isEnabled?: boolean }
  ) => Promise<boolean>;
  resetShortcuts: () => Promise<boolean>;
}

