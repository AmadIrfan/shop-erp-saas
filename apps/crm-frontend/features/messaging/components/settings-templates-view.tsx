"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import {
  deleteMessageTemplateAction,
  fetchMessageTemplatesAction,
  saveMessageTemplateAction,
} from "../actions/template-actions";
import { SettingsTemplateDialog } from "./settings-template-dialog";
import type { MessageTemplateItem, SettingsTemplatesState } from "../types";

export interface SettingsTemplatesViewProps {
  initialTemplates: MessageTemplateItem[];
}

export function SettingsTemplatesView({ initialTemplates }: SettingsTemplatesViewProps) {
  const [state, setState] = React.useState<SettingsTemplatesState>({
    templates: initialTemplates,
    isDialogOpen: false,
    editingTemplate: null,
    isLoading: false,
  });

  const reloadTemplates = async () => {
    setState((p) => ({ ...p, isLoading: true }));
    const res = await fetchMessageTemplatesAction();
    setState((p) => ({ ...p, isLoading: false, templates: res.success && res.data ? res.data : p.templates }));
  };

  const handleSetDefault = async (tpl: MessageTemplateItem) => {
    const res = await apiClient.execute(
      () =>
        saveMessageTemplateAction({
          id: tpl.id,
          name: tpl.name,
          category: tpl.category,
          channel: tpl.channel,
          subject: tpl.subject || "",
          body: tpl.body,
          isDefault: true,
        }),
      { loadingMessage: "Updating default template...", successMessage: `"${tpl.name}" set as default`, toastId: "tpl-default" }
    );
    if (res.success) await reloadTemplates();
  };

  const handleDelete = async (tpl: MessageTemplateItem) => {
    const res = await apiClient.execute(() => deleteMessageTemplateAction(tpl.id), {
      loadingMessage: "Removing template...",
      successMessage: `Removed "${tpl.name}"`,
      toastId: "tpl-del",
    });
    if (res.success) await reloadTemplates();
  };

  const columns: Array<DataTableColumn<MessageTemplateItem>> = [
    { key: "name", header: "Template Name", render: (t) => <span className="font-semibold">{t.name}</span> },
    { key: "category", header: "Category", render: (t) => <Badge variant="outline" className="text-[10px] font-mono">{t.category}</Badge> },
    { key: "channel", header: "Channel", render: (t) => <Badge variant="secondary" className="text-[10px] font-mono">{t.channel}</Badge> },
    { key: "preview", header: "Message Preview", render: (t) => <span className="text-xs text-muted-foreground truncate max-w-[260px] block">{t.body}</span> },
    { key: "default", header: "Default", render: (t) => t.isDefault ? <Badge variant="secondary" className="text-[10px]">Default</Badge> : <span className="text-xs text-muted-foreground">—</span> },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (t) => (
        <div className="inline-flex items-center gap-1">
          {!t.isDefault && <Button type="button" variant="outline" size="sm" onClick={() => void handleSetDefault(t)}>Set Default</Button>}
          <Button type="button" variant="ghost" size="sm" onClick={() => setState((p) => ({ ...p, isDialogOpen: true, editingTemplate: t }))}><GoogleIcon name="edit" className="text-sm" /></Button>
          {!t.isDefault && <Button type="button" variant="ghost" size="sm" onClick={() => void handleDelete(t)} className="text-destructive"><GoogleIcon name="delete" className="text-sm" /></Button>}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-3">
      <Card className="bg-card border-border rounded-md overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-border/60 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <GoogleIcon name="description" className="text-base text-primary" />
              Message Templates (WhatsApp, SMS &amp; Email)
              <Badge variant="outline" className="text-[10px] font-mono">Alt+M</Badge>
            </h2>
            <p className="text-xs text-muted-foreground">Manage reusable templates with dynamic customer, invoice, and pending balance tokens.</p>
          </div>
          <Button type="button" size="sm" onClick={() => setState((p) => ({ ...p, isDialogOpen: true, editingTemplate: null }))}>
            <GoogleIcon name="add" className="text-sm" />
            <span>New Template</span>
          </Button>
        </div>
        <DataTable columns={columns} data={state.templates} keyExtractor={(t) => t.id} isLoading={state.isLoading} emptyState={{ icon: "description", title: "No templates configured" }} />
      </Card>

      <SettingsTemplateDialog
        isOpen={state.isDialogOpen}
        editingTemplate={state.editingTemplate}
        onClose={() => setState((p) => ({ ...p, isDialogOpen: false, editingTemplate: null }))}
        onSaved={reloadTemplates}
      />
    </div>
  );
}
