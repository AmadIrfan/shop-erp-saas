"use client";

import React from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { FullScreenDialog } from "@/components/ui/full-screen-dialog";
import { Button } from "@/components/ui/button";
import { FormikInput } from "@/components/ui/formik-field";
import { FormikTextarea } from "@/components/ui/formik-textarea";
import { CustomSelect } from "@/components/ui/custom-select";
import { LabeledField } from "@/components/ui/labeled-field";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { saveMessageTemplateAction } from "../actions/template-actions";
import {
  INITIAL_TEMPLATE_FORM,
  TEMPLATE_CATEGORY_OPTIONS,
  TEMPLATE_CHANNEL_OPTIONS,
  TEMPLATE_VARIABLES,
  renderTemplateVariables,
} from "../constants";
import type { MessageTemplateFormValues, MessageTemplateItem } from "../types";

const templateSchema = Yup.object({
  name: Yup.string().trim().min(2, "Name too short").max(80).required("Template name is required"),
  category: Yup.string().required(),
  channel: Yup.string().required(),
  body: Yup.string().trim().min(5, "Message body is too short").required("Message body is required"),
});

const SAMPLE_VARS: Record<string, string> = Object.fromEntries(
  TEMPLATE_VARIABLES.map((v) => [v.token.replace(/\{\{|\}\}/g, ""), v.sample])
);

export interface SettingsTemplateDialogProps {
  isOpen: boolean;
  editingTemplate: MessageTemplateItem | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function SettingsTemplateDialog({
  isOpen,
  editingTemplate,
  onClose,
  onSaved,
}: SettingsTemplateDialogProps) {
  const initialValues: MessageTemplateFormValues = editingTemplate
    ? {
        name: editingTemplate.name,
        category: editingTemplate.category,
        channel: editingTemplate.channel,
        subject: editingTemplate.subject || "",
        body: editingTemplate.body,
        isDefault: editingTemplate.isDefault,
      }
    : INITIAL_TEMPLATE_FORM;

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={templateSchema}
      enableReinitialize
      onSubmit={async (values) => {
        const res = await apiClient.execute(
          () => saveMessageTemplateAction({ id: editingTemplate?.id, ...values }),
          {
            loadingMessage: editingTemplate ? "Updating template..." : "Creating template...",
            successMessage: editingTemplate ? "Template updated" : "Template created",
            toastId: "template-save",
          }
        );
        if (res.success) {
          await onSaved();
          onClose();
        }
      }}
    >
      {({ values, setFieldValue, isSubmitting, submitForm }) => (
        <FullScreenDialog
          isOpen={isOpen}
          onClose={onClose}
          title={editingTemplate ? `Edit Template: ${editingTemplate.name}` : "Create Message Template"}
          description="Configure dynamic WhatsApp, SMS, and Email templates with live variable substitution."
          icon="description"
          footer={
            <div className="flex items-center justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
              <Button type="button" size="sm" disabled={isSubmitting} onClick={() => void submitForm()}>
                <GoogleIcon name="save" className="text-sm" />
                <span>{isSubmitting ? "Saving..." : "Save Template"}</span>
              </Button>
            </div>
          }
        >
          <Form className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-3">
              <FormikInput name="name" label="Template Name *" placeholder="e.g. Invoice Receipt WhatsApp" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <CustomSelect label="Category *" value={values.category} options={TEMPLATE_CATEGORY_OPTIONS} onChange={(v) => setFieldValue("category", v)} />
                <CustomSelect label="Channel Scope *" value={values.channel} options={TEMPLATE_CHANNEL_OPTIONS} onChange={(v) => setFieldValue("channel", v)} />
              </div>
              <FormikInput name="subject" label="Email Subject (Optional)" placeholder="Invoice #{{invoice_number}} from {{store_name}}" />
              <LabeledField label="Message Body *">
                <FormikTextarea name="body" rows={5} placeholder="Hello {{customer_name}}, your invoice #{{invoice_number}}..." />
              </LabeledField>
              <div className="flex items-center justify-between p-2.5 rounded-md border border-border bg-muted/20">
                <div>
                  <p className="text-xs font-semibold">Default for Category</p>
                  <p className="text-[11px] text-muted-foreground">Auto-selected when opening composer</p>
                </div>
                <Button type="button" size="sm" variant={values.isDefault ? "default" : "outline"} onClick={() => setFieldValue("isDefault", !values.isDefault)}>
                  {values.isDefault ? "Default ON" : "Set Default"}
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-3 rounded-md border border-border bg-muted/20 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Insert Dynamic Variable</p>
                <div className="flex flex-wrap gap-1.5">
                  {TEMPLATE_VARIABLES.map((v) => (
                    <Button
                      key={v.token}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void setFieldValue("body", `${values.body}${values.body && !values.body.endsWith(" ") ? " " : ""}${v.token}`)}
                      className="h-7 text-[11px] font-mono"
                    >
                      {v.token}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-md border border-border bg-card space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <GoogleIcon name="visibility" className="text-sm text-primary" />
                  Live Sample Preview
                </p>
                {values.subject && (
                  <p className="text-xs font-semibold border-b border-border/60 pb-1.5">
                    Subject: {renderTemplateVariables(values.subject, SAMPLE_VARS)}
                  </p>
                )}
                <p className="text-xs whitespace-pre-wrap leading-relaxed text-foreground">
                  {values.body ? renderTemplateVariables(values.body, SAMPLE_VARS) : "Start typing to preview your rendered message..."}
                </p>
              </div>
            </div>
          </Form>
        </FullScreenDialog>
      )}
    </Formik>
  );
}
