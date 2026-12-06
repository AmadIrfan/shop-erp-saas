export interface MessageTemplateItem {
  id: string;
  code: string;
  name: string;
  category: string;
  channel: string;
  subject?: string | null;
  body: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt?: string;
}

export interface MessageTemplateFormValues {
  name: string;
  category: string;
  channel: string;
  subject: string;
  body: string;
  isDefault: boolean;
}

export interface SettingsTemplatesState {
  templates: MessageTemplateItem[];
  isDialogOpen: boolean;
  editingTemplate: MessageTemplateItem | null;
  isLoading: boolean;
}
