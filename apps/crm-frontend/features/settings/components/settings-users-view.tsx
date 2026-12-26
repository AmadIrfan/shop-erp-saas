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
import { formatLocalDate } from "@/lib/date-utils";
import { createStoreUserAction, fetchStoreUsersAction, toggleStoreUserStatusAction, type StoreUserRecord } from "../actions/users-actions";

const ROLE_OPTIONS = [
  { value: "CASHIER", label: "Cashier", description: "POS & Orders", icon: "point_of_sale" },
  { value: "MANAGER", label: "Manager", description: "Catalog & Inventory", icon: "manage_accounts" },
  { value: "OWNER", label: "Owner", description: "Full Admin Access", icon: "admin_panel_settings" },
];

const userSchema = Yup.object({
  name: Yup.string().trim().required("Full name is required"),
  email: Yup.string().trim().email("Valid email required").required("Email is required"),
  password: Yup.string().min(6, "At least 6 characters").required("Password is required"),
  role: Yup.string().oneOf(["CASHIER", "MANAGER", "OWNER"]).required(),
  pinCode: Yup.string().optional(),
});

export function SettingsUsersView({ initialUsers }: { initialUsers: StoreUserRecord[] }) {
  const [state, setState] = React.useState<{ users: StoreUserRecord[]; isCreateOpen: boolean }>({
    users: initialUsers, isCreateOpen: false,
  });

  const reload = async () => {
    const res = await fetchStoreUsersAction();
    if (res.success && res.data) setState((p) => ({ ...p, users: res.data! }));
  };

  const columns: Array<DataTableColumn<StoreUserRecord>> = [
    { key: "name", header: "User", render: (u) => <span className="font-semibold">{u.name}</span> },
    { key: "email", header: "Email", render: (u) => <span className="font-mono">{u.email}</span> },
    { key: "role", header: "Role", render: (u) => <Badge variant="secondary" className="text-[10px] font-mono">{u.role}</Badge> },
    { key: "status", header: "Status", render: (u) => <Badge variant={u.isActive ? "outline" : "destructive"} className="text-[10px]">{u.isActive ? "Active" : "Disabled"}</Badge> },
    { key: "created", header: "Created", render: (u) => <span className="text-muted-foreground">{formatLocalDate(u.createdAt)}</span> },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (u) => {
        const activeOwnerCount = state.users.filter((x) => x.role === "OWNER" && x.isActive).length;
        const isLastActiveOwner = u.role === "OWNER" && u.isActive && activeOwnerCount <= 1;
        return (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLastActiveOwner}
            title={isLastActiveOwner ? "At least one active Owner is required" : undefined}
            onClick={() => void apiClient.execute(() => toggleStoreUserStatusAction(u.id, !u.isActive), { loadingMessage: "Updating user...", successMessage: u.isActive ? "User disabled" : "User enabled" }).then(() => reload())}
          >
            {isLastActiveOwner ? "Protected" : u.isActive ? "Disable" : "Enable"}
          </Button>
        );
      },
    },
  ];

  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <GoogleIcon name="manage_accounts" className="text-primary text-base" />
            Store Users &amp; Staff Accounts ({state.users.length})
          </span>
          <p className="text-[11px] text-muted-foreground mt-0.5">Create cashier, manager, or owner accounts for this store.</p>
        </div>
        <Button type="button" size="sm" onClick={() => setState((p) => ({ ...p, isCreateOpen: true }))}>
          <GoogleIcon name="person_add" className="text-sm" /><span>Add User Account</span>
        </Button>
      </div>

      <DataTable columns={columns} data={state.users} keyExtractor={(u) => u.id} emptyState={{ icon: "manage_accounts", title: "No users found" }} />

      <Formik
        initialValues={{ name: "", email: "", password: "", role: "CASHIER", pinCode: "" }}
        validationSchema={userSchema}
        onSubmit={async (values, { resetForm }) => {
          const res = await apiClient.execute(() => createStoreUserAction(values), { loadingMessage: "Creating user...", successMessage: "User account created" });
          if (res.success) { resetForm(); setState((p) => ({ ...p, isCreateOpen: false })); await reload(); }
        }}
      >
        {({ values, setFieldValue, isSubmitting, submitForm }) => (
          <FullScreenDialog
            isOpen={state.isCreateOpen}
            onClose={() => setState((p) => ({ ...p, isCreateOpen: false }))}
            title="Create Store User Account"
            description="Add a new staff member with login credentials for this store."
            icon="person_add"
            footer={
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, isCreateOpen: false }))}>Cancel</Button>
                <Button type="button" size="sm" disabled={isSubmitting} onClick={() => void submitForm()}>Create User</Button>
              </div>
            }
          >
            <Form className="max-w-xl mx-auto space-y-4">
              <FormikInput name="name" label="Full Name" required placeholder="e.g. Ali Hassan" />
              <FormikInput name="email" label="Login Email" required placeholder="staff@store.com" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormikInput name="password" label="Password" type="password" required placeholder="Minimum 6 characters" />
                <FormikInput name="pinCode" label="Quick PIN" type="password" placeholder="Optional 4-6 digit PIN" />
              </div>
              <OptionButtonGroup label="Assigned Role" required value={values.role} options={ROLE_OPTIONS} columns={3} onChange={(v) => void setFieldValue("role", v)} />
            </Form>
          </FullScreenDialog>
        )}
      </Formik>
    </Card>
  );
}
