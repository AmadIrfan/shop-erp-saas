"use client";

import * as React from "react";
import { Formik, Form } from "formik";
import { FormikInput } from "@/components/ui/formik-field";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { AUTH_LABELS, INITIAL_RESET_PASSWORD_WITH_PIN_VALUES } from "../constants";
import { resetPasswordWithPinSchema } from "../validation/schema";
import type { ResetPasswordWithPinValues } from "../types";

export interface ForgotPasswordResetStepProps {
  identifier: string;
  isSubmitting: boolean;
  onBackToIdentifier: () => void;
  onSubmit: (
    values: ResetPasswordWithPinValues,
    setSubmitting: (isSubmitting: boolean) => void
  ) => void;
}

export function ForgotPasswordResetStep({
  identifier,
  isSubmitting,
  onBackToIdentifier,
  onSubmit,
}: ForgotPasswordResetStepProps) {
  const initialValues: ResetPasswordWithPinValues = {
    ...INITIAL_RESET_PASSWORD_WITH_PIN_VALUES,
    identifier,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-border text-xs">
        <span className="text-muted-foreground truncate">{identifier}</span>
        <button
          type="button"
          onClick={onBackToIdentifier}
          className="text-primary hover:underline font-medium"
        >
          {AUTH_LABELS.CHANGE_LINK}
        </button>
      </div>

      <p className="text-xs text-muted-foreground leading-normal">
        {AUTH_LABELS.PIN_ASSISTANCE_DESC}
      </p>

      <Formik<ResetPasswordWithPinValues>
        initialValues={initialValues}
        validationSchema={resetPasswordWithPinSchema}
        onSubmit={(values, { setSubmitting }) => onSubmit(values, setSubmitting)}
      >
        {() => (
          <Form className="space-y-3">
            <FormikInput
              name="pinCode"
              label={AUTH_LABELS.PIN_LABEL}
              type="password"
              maxLength={4}
              placeholder="••••"
              autoFocus
              className="h-9 text-xs font-mono tracking-widest text-center focus-visible:ring-ring focus-visible:border-ring"
            />

            <FormikInput
              name="newPassword"
              label={AUTH_LABELS.NEW_PASSWORD_LABEL}
              type="password"
              autoComplete="new-password"
              className="h-9 text-xs focus-visible:ring-ring focus-visible:border-ring"
            />

            <FormikInput
              name="confirmPassword"
              label={AUTH_LABELS.CONFIRM_PASSWORD_LABEL}
              type="password"
              autoComplete="new-password"
              className="h-9 text-xs focus-visible:ring-ring focus-visible:border-ring"
            />

            <Button
              type="submit"
              className="w-full h-9 text-xs font-semibold shadow-md shadow-primary/20 mt-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="inline-block w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className="flex items-center gap-1.5 justify-center">
                  <GoogleIcon name="lock_reset" className="text-sm" />
                  <span>{AUTH_LABELS.RESET_PASSWORD_BTN}</span>
                </span>
              )}
            </Button>
          </Form>
        )}
      </Formik>
    </div>
  );
}

