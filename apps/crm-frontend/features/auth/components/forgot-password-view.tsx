"use client";

import * as React from "react";
import Link from "next/link";
import { Formik, Form } from "formik";
import { FormikInput } from "@/components/ui/formik-field";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";
import { AuthHeader } from "./auth-header";
import { AuthFooter } from "./auth-footer";
import { LoginCard } from "./login-card";
import { ForgotPasswordResetStep } from "./forgot-password-reset-step";
import { AUTH_LABELS, INITIAL_FORGOT_PASSWORD_VALUES } from "../constants";
import { forgotPasswordSchema } from "../validation/schema";
import { useForgotPasswordHandlers } from "../handlers/use-forgot-password-handlers";
import type { ForgotPasswordValues } from "../types";

export function ForgotPasswordView() {
  const {
    state,
    handleIdentifierSubmit,
    handleResetPasswordSubmit,
    handleBackToIdentifier,
  } = useForgotPasswordHandlers();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-foreground px-4 font-sans">
      <div>
        <AuthHeader />

        <main className="w-full flex justify-center pb-8">
          <LoginCard>
            <h1 className="text-2xl font-bold text-foreground tracking-tight mb-2">
              {state.step === "reset"
                ? AUTH_LABELS.RESET_PASSWORD_TITLE
                : AUTH_LABELS.PASSWORD_ASSISTANCE_TITLE}
            </h1>

            {state.step === "success" ? (
              <div className="space-y-4">
                <div className="rounded-md bg-primary/10 border border-primary/25 p-4 text-xs text-foreground">
                  <div className="flex items-center gap-2 font-semibold text-primary mb-1">
                    <GoogleIcon name="check_circle" className="text-lg" />
                    <span>Password Reset Completed</span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    {state.successMessage || AUTH_LABELS.PASSWORD_ASSISTANCE_SUCCESS}
                  </p>
                </div>

                <Button asChild className="w-full h-9 text-xs font-semibold shadow-md shadow-primary/20">
                  <Link href={ROUTES.LOGIN}>
                    Proceed to {AUTH_LABELS.SIGN_IN_TITLE}
                  </Link>
                </Button>
              </div>
            ) : state.step === "reset" ? (
              <ForgotPasswordResetStep
                identifier={state.identifier}
                isSubmitting={state.isSubmitting}
                onBackToIdentifier={handleBackToIdentifier}
                onSubmit={handleResetPasswordSubmit}
              />
            ) : (
              <div>
                <p className="text-xs text-muted-foreground mb-4 leading-normal">
                  {AUTH_LABELS.PASSWORD_ASSISTANCE_DESC}
                </p>

                <Formik<ForgotPasswordValues>
                  initialValues={INITIAL_FORGOT_PASSWORD_VALUES}
                  validationSchema={forgotPasswordSchema}
                  onSubmit={(values, { setSubmitting }) =>
                    handleIdentifierSubmit(values, setSubmitting)
                  }
                >
                  {() => (
                    <Form className="space-y-4">
                      <FormikInput
                        name="identifier"
                        label={AUTH_LABELS.IDENTIFIER_LABEL}
                        autoComplete="username"
                        autoFocus
                        className="h-9 text-xs focus-visible:ring-ring focus-visible:border-ring"
                      />

                      <Button
                        type="submit"
                        className="w-full h-9 text-xs font-semibold shadow-md shadow-primary/20"
                        disabled={state.isSubmitting}
                      >
                        {state.isSubmitting ? (
                          <span className="inline-block w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                        ) : (
                          AUTH_LABELS.CONTINUE_BTN
                        )}
                      </Button>
                    </Form>
                  )}
                </Formik>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-border space-y-2 text-xs text-muted-foreground">
              <p className="leading-normal">{AUTH_LABELS.PASSWORD_ASSISTANCE_NOTE}</p>
              <div>
                <Link
                  href={ROUTES.LOGIN}
                  className="text-primary hover:underline inline-flex items-center gap-1 font-medium"
                >
                  <GoogleIcon name="arrow_back" className="text-sm" />
                  <span>Return to Sign in</span>
                </Link>
              </div>
            </div>
          </LoginCard>
        </main>
      </div>

      <AuthFooter />
    </div>
  );
}
