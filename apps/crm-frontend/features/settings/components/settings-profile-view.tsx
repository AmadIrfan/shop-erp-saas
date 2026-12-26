"use client";

import React from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FormikInput } from "@/components/ui/formik-field";
import { LabeledField } from "@/components/ui/labeled-field";
import { GoogleIcon } from "@/components/ui/google-icon";
import { apiClient } from "@/lib/api-client";
import { resetAllToursAction } from "@/features/tour";
import { updateMyProfileAction } from "../actions";

const profileSchema = Yup.object({
  name: Yup.string().trim().required("Full name is required"),
  pinCode: Yup.string().trim().optional(),
});

export interface SettingsProfileViewProps {
  user: { id: string; name: string; email: string; role: string } | null;
}

export function SettingsProfileView({ user }: SettingsProfileViewProps) {
  if (!user) {
    return <Card className="p-4 bg-card border-border rounded-md text-xs text-muted-foreground">No active user session found.</Card>;
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 bg-card border-border rounded-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12 rounded-full border border-border">
            <AvatarFallback className="text-sm font-bold">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-foreground">{user.name}</h2>
              <Badge variant="secondary" className="text-[10px] font-mono">{user.role}</Badge>
              <Badge variant="outline" className="text-[10px] text-emerald-600 dark:text-emerald-400">Active</Badge>
            </div>
            <p className="text-xs text-muted-foreground font-mono mt-0.5">{user.email}</p>
          </div>
        </div>
        <div className="text-right text-[11px] text-muted-foreground font-mono">
          <div>Account ID</div>
          <div className="text-foreground">{user.id.slice(0, 8)}...</div>
        </div>
      </Card>

      <Card className="p-4 bg-card border-border rounded-md space-y-4">
        <div className="border-b border-border/60 pb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <GoogleIcon name="person" className="text-primary text-base" />
            Profile &amp; Security Details
          </h3>
        </div>

        <Formik
          initialValues={{ name: user.name, pinCode: "" }}
          validationSchema={profileSchema}
          enableReinitialize
          onSubmit={async (values) => {
            await apiClient.execute(
              () => updateMyProfileAction({ userId: user.id, name: values.name, pinCode: values.pinCode || undefined }),
              { loadingMessage: "Updating profile...", successMessage: "Profile updated" }
            );
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormikInput name="name" label="Full Name" required placeholder="Your display name" />
                <LabeledField label="Email Address (Locked)" description="Primary login email cannot be changed.">
                  <Input value={user.email} disabled readOnly className="h-9 text-xs bg-muted/50 cursor-not-allowed" />
                </LabeledField>
                <FormikInput name="pinCode" label="New Security PIN" type="password" placeholder="Leave blank to keep existing PIN" />
                <LabeledField label="Assigned Role" description="Managed by store owner in Users & Permissions.">
                  <Input value={user.role} disabled readOnly className="h-9 text-xs bg-muted/50 font-mono" />
                </LabeledField>
              </div>
              <div className="flex justify-end border-t border-border/60 pt-3">
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  <GoogleIcon name="save" className="text-sm" /><span>{isSubmitting ? "Saving..." : "Save Profile"}</span>
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </Card>

      <Card className="p-4 bg-card border-border rounded-md flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <GoogleIcon name="help_outline" className="text-primary text-base" />
            Guided Tours &amp; Onboarding
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Reset completed walkthroughs so interactive tours auto-start again on Dashboard, POS, Customers, and Collection.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            void apiClient.execute(() => resetAllToursAction(), {
              loadingMessage: "Resetting tours...",
              successMessage: "All guided tours reset",
            })
          }
        >
          <GoogleIcon name="restart_alt" className="text-sm" />
          <span>Reset All Tours</span>
        </Button>
      </Card>
    </div>
  );
}
