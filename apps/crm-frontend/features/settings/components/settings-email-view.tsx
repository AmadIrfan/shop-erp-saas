"use client";

import React from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FullScreenDialog } from "@/components/ui/full-screen-dialog";
import { FormikInput } from "@/components/ui/formik-field";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { deleteEmailAccountAction, fetchEmailAccountsAction, saveEmailAccountAction, type EmailAccountRecord } from "../actions/email-actions";

const PROVIDER_OPTIONS = [
  { value: "GOOGLE_SMTP" as const, label: "Google SMTP", description: "smtp.gmail.com:587", icon: "mail" },
  { value: "CUSTOM_SMTP" as const, label: "Custom SMTP", description: "Any SMTP server", icon: "dns" },
  { value: "IMAP" as const, label: "SMTP + IMAP", description: "Mail & inbox sync", icon: "sync" },
];

const emailSchema = Yup.object({
  label: Yup.string().trim().required("Account label is required"),
  emailAddress: Yup.string().trim().email("Valid email required").required("Email address is required"),
  smtpHost: Yup.string().trim().required("SMTP host is required"),
  smtpPort: Yup.number().required("Port required"),
  envPasswordKey: Yup.string().trim().required(".env variable key is required"),
});

export function SettingsEmailView({ initialAccounts }: { initialAccounts: EmailAccountRecord[] }) {
  const [state, setState] = React.useState<{ accounts: EmailAccountRecord[]; isOpen: boolean; editing: EmailAccountRecord | null }>({
    accounts: initialAccounts, isOpen: false, editing: null,
  });

  const reload = async () => {
    const res = await fetchEmailAccountsAction();
    if (res.success && res.data) setState((p) => ({ ...p, accounts: res.data! }));
  };

  const columns: Array<DataTableColumn<EmailAccountRecord>> = [
    { key: "label", header: "Label", render: (a) => <span className="font-semibold">{a.label} {a.isDefault && <Badge variant="secondary" className="ml-1 text-[9px]">Default</Badge>}</span> },
    { key: "provider", header: "Provider", render: (a) => <Badge variant="outline" className="text-[10px] font-mono">{a.provider}</Badge> },
    { key: "email", header: "Email Address", render: (a) => <span className="font-mono">{a.emailAddress}</span> },
    { key: "host", header: "SMTP / IMAP", render: (a) => <span className="font-mono text-[11px] text-muted-foreground">{a.smtpHost}:{a.smtpPort}{a.imapHost ? ` • ${a.imapHost}:${a.imapPort || 993}` : ""}</span> },
    { key: "envKey", header: ".env Key", render: (a) => <code className="text-[10px] px-1.5 py-0.5 rounded-sm bg-muted">{a.envPasswordKey}</code> },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (a) => (
        <div className="inline-flex items-center gap-1">
          <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isOpen: true, editing: a }))}>Edit</Button>
          <Button type="button" variant="destructive" size="sm" onClick={() => void apiClient.execute(() => deleteEmailAccountAction(a.id), { loadingMessage: "Removing...", successMessage: "Email account removed" }).then(() => reload())}>Remove</Button>
        </div>
      ),
    },
  ];

  const ed = state.editing;

  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <GoogleIcon name="mail" className="text-primary text-base" />
            Email Accounts (Google SMTP / Custom SMTP / IMAP)
          </span>
          <p className="text-[11px] text-muted-foreground mt-0.5">Add multiple email accounts; passwords are read strictly from <code className="font-mono">apps/crm-backend/.env</code>.</p>
        </div>
        <Button type="button" size="sm" onClick={() => setState((p) => ({ ...p, isOpen: true, editing: null }))}>
          <GoogleIcon name="add" className="text-sm" /><span>Add Email Account</span>
        </Button>
      </div>

      <DataTable columns={columns} data={state.accounts} keyExtractor={(a) => a.id} emptyState={{ icon: "mail", title: "No email accounts configured", description: "Add Google SMTP, Custom SMTP, or IMAP accounts." }} />

      <Formik
        initialValues={{
          label: ed?.label || "", provider: ed?.provider || ("GOOGLE_SMTP" as const), emailAddress: ed?.emailAddress || "",
          smtpHost: ed?.smtpHost || "smtp.gmail.com", smtpPort: ed?.smtpPort || 587,
          imapHost: ed?.imapHost || "imap.gmail.com", imapPort: ed?.imapPort || 993,
          envPasswordKey: ed?.envPasswordKey || "SMTP_PASS", isDefault: ed?.isDefault ?? state.accounts.length === 0,
        }}
        validationSchema={emailSchema}
        enableReinitialize
        onSubmit={async (values) => {
          const res = await apiClient.execute(() => saveEmailAccountAction({ id: ed?.id, ...values, smtpPort: Number(values.smtpPort), imapPort: Number(values.imapPort) }), { loadingMessage: "Saving email account...", successMessage: "Email account saved" });
          if (res.success) { setState((p) => ({ ...p, isOpen: false, editing: null })); await reload(); }
        }}
      >
        {({ values, setFieldValue, isSubmitting, submitForm }) => (
          <FullScreenDialog
            isOpen={state.isOpen}
            onClose={() => setState((p) => ({ ...p, isOpen: false, editing: null }))}
            title={ed ? `Edit Email Account: ${ed.label}` : "Add Email Account"}
            description="Configure Google SMTP, Custom SMTP, or IMAP. Passwords stay securely in .env."
            icon="mail"
            footer={
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isOpen: false, editing: null }))}>Cancel</Button>
                <Button type="button" size="sm" disabled={isSubmitting} onClick={() => void submitForm()}>
                  <GoogleIcon name="save" className="text-sm" /><span>{isSubmitting ? "Saving..." : "Save Account"}</span>
                </Button>
              </div>
            }
          >
            <Form className="max-w-2xl mx-auto space-y-4">
              <OptionButtonGroup label="Provider Type" value={values.provider} options={PROVIDER_OPTIONS} columns={3} onChange={(v) => {
                void setFieldValue("provider", v);
                if (v === "GOOGLE_SMTP") { void setFieldValue("smtpHost", "smtp.gmail.com"); void setFieldValue("smtpPort", 587); }
              }} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormikInput name="label" label="Account Label" required placeholder="e.g. Sales Gmail" />
                <FormikInput name="emailAddress" label="Email Address" required placeholder="sales@company.com" />
                <FormikInput name="smtpHost" label="SMTP Host" required />
                <FormikInput name="smtpPort" label="SMTP Port" type="number" required />
                {values.provider === "IMAP" && <><FormikInput name="imapHost" label="IMAP Host" /><FormikInput name="imapPort" label="IMAP Port" type="number" /></>}
              </div>
              <FormikInput name="envPasswordKey" label=".env Password Key" required placeholder="SMTP_PASS" description="Set this variable name in apps/crm-backend/.env" />
              <div className="flex items-center gap-2">
                <input id="isDefaultEmail" type="checkbox" checked={values.isDefault} onChange={(e) => void setFieldValue("isDefault", e.target.checked)} />
                <label htmlFor="isDefaultEmail" className="text-xs">Set as default sending account</label>
              </div>
            </Form>
          </FullScreenDialog>
        )}
      </Formik>
    </Card>
  );
}
