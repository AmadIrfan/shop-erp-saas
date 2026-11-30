"use client";

import * as React from "react";
import Link from "next/link";
import { Formik, Form } from "formik";
import { FormikInput } from "@/components/ui/formik-field";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";
import { AUTH_LABELS } from "../constants";
import { loginIdentifierSchema } from "../validation/schema";
import type { LoginIdentifierValues } from "../types";

export interface LoginStepIdentifierProps {
  initialIdentifier: string;
  isSubmitting: boolean;
  showHelp: boolean;
  onSubmit: (values: LoginIdentifierValues, setSubmitting: (s: boolean) => void) => void;
  onToggleHelp: () => void;
}

export function LoginStepIdentifier({
  initialIdentifier,
  isSubmitting,
  showHelp,
  onSubmit,
  onToggleHelp,
}: LoginStepIdentifierProps) {
  return (
    <div className="w-full">
      <h1 className="text-2xl font-bold text-foreground tracking-tight mb-4">
        {AUTH_LABELS.SIGN_IN_TITLE}
      </h1>

      <Formik<LoginIdentifierValues>
        initialValues={{ identifier: initialIdentifier }}
        validationSchema={loginIdentifierSchema}
        onSubmit={(values, { setSubmitting }) => onSubmit(values, setSubmitting)}
        enableReinitialize
      >
        {() => (
          <Form className="space-y-4">
            <FormikInput
              name="identifier"
              label={AUTH_LABELS.IDENTIFIER_LABEL}
              type="text"
              autoComplete="username"
              autoFocus
              className="h-9 text-xs focus-visible:ring-ring focus-visible:border-ring"
            />

            <Button
              type="submit"
              className="w-full h-9 text-xs font-semibold shadow-md shadow-primary/20"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="inline-block w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              ) : (
                AUTH_LABELS.CONTINUE_BTN
              )}
            </Button>
          </Form>
        )}
      </Formik>

      <p className="text-[11px] text-muted-foreground mt-4 leading-normal">
        {AUTH_LABELS.CONDITIONS_NOTICE}
      </p>

      {/* Expandable "Need help?" */}
      <div className="mt-4 pt-2">
        <button
          type="button"
          onClick={onToggleHelp}
          className="flex items-center gap-1 text-xs text-primary hover:underline cursor-pointer select-none font-medium"
        >
          <GoogleIcon
            name={showHelp ? "expand_less" : "expand_more"}
            className="text-base"
          />
          <span>{AUTH_LABELS.NEED_HELP}</span>
        </button>

        {showHelp && (
          <div className="mt-2 pl-3 space-y-1.5 text-xs animate-in fade-in-0 duration-150">
            <div>
              <Link
                href={ROUTES.FORGOT_PASSWORD}
                className="text-primary hover:underline font-medium"
              >
                {AUTH_LABELS.FORGOT_PASSWORD}
              </Link>
            </div>
            <div>
              <Link
                href={ROUTES.SETUP}
                className="text-primary hover:underline font-medium"
              >
                {AUTH_LABELS.OTHER_ISSUES}
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Setup Wizard Divider & Action (replaces standalone registration) */}
      <div className="relative mt-8 pt-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-[11px]">
          <span className="bg-card px-2.5 text-muted-foreground">
            {AUTH_LABELS.NEW_STORE_PROMPT}
          </span>
        </div>
      </div>

      <div className="mt-3">
        <Button
          asChild
          variant="outline"
          className="w-full h-9 text-xs font-medium hover:bg-accent hover:text-accent-foreground"
        >
          <Link href={ROUTES.SETUP}>
            {AUTH_LABELS.SETUP_STORE_BTN}
          </Link>
        </Button>
      </div>
    </div>
  );
}
