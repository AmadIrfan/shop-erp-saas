"use client";

import * as React from "react";
import Link from "next/link";
import { Formik, Form } from "formik";
import { FormikInput } from "@/components/ui/formik-field";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";
import { AUTH_LABELS } from "../constants";
import { loginPasswordSchema } from "../validation/schema";
import type { LoginPasswordValues } from "../types";

export interface LoginStepPasswordProps {
  identifier: string;
  isSubmitting: boolean;
  showPassword: boolean;
  onChangeIdentifier: () => void;
  onTogglePassword: () => void;
  onSubmit: (values: LoginPasswordValues, setSubmitting: (s: boolean) => void) => void;
}

export function LoginStepPassword({
  identifier,
  isSubmitting,
  showPassword,
  onChangeIdentifier,
  onTogglePassword,
  onSubmit,
}: LoginStepPasswordProps) {
  return (
    <div className="w-full">
      <h1 className="text-2xl font-bold text-foreground tracking-tight mb-2">
        {AUTH_LABELS.SIGN_IN_TITLE}
      </h1>

      {/* Selected Identifier Display with "Change" Link */}
      <div className="flex items-center gap-2 text-xs mb-4">
        <span className="text-foreground font-medium">{identifier}</span>
        <button
          type="button"
          onClick={onChangeIdentifier}
          className="text-primary hover:underline cursor-pointer font-medium"
        >
          {AUTH_LABELS.CHANGE_LINK}
        </button>
      </div>

      <Formik<LoginPasswordValues>
        initialValues={{
          identifier,
          password: "",
          rememberMe: false,
        }}
        validationSchema={loginPasswordSchema}
        onSubmit={(values, { setSubmitting }) => onSubmit(values, setSubmitting)}
      >
        {({ values, handleChange }) => (
          <Form className="space-y-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">
                  {AUTH_LABELS.PASSWORD_LABEL}
                </span>
                <Link
                  href={ROUTES.FORGOT_PASSWORD}
                  className="text-primary hover:underline text-[11px] font-medium"
                >
                  {AUTH_LABELS.FORGOT_PASSWORD}
                </Link>
              </div>

              <div className="relative">
                <FormikInput
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  autoFocus
                  className="h-9 text-xs pr-10 focus-visible:ring-ring focus-visible:border-ring"
                />
                <button
                  type="button"
                  onClick={onTogglePassword}
                  className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground cursor-pointer select-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <GoogleIcon
                    name={showPassword ? "visibility_off" : "visibility"}
                    className="text-lg"
                  />
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-9 text-xs font-semibold shadow-md shadow-primary/20"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="inline-block w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              ) : (
                AUTH_LABELS.SIGN_IN_BTN
              )}
            </Button>

            {/* "Keep me signed in" checkbox */}
            <div className="flex items-center gap-2 pt-1">
              <input
                id="rememberMe"
                name="rememberMe"
                type="checkbox"
                checked={values.rememberMe}
                onChange={handleChange}
                className="h-3.5 w-3.5 rounded-sm border-border text-primary focus:ring-ring cursor-pointer accent-primary"
              />
              <label
                htmlFor="rememberMe"
                className="text-xs text-foreground cursor-pointer select-none"
              >
                {AUTH_LABELS.REMEMBER_ME}{" "}
                <span className="text-primary hover:underline cursor-pointer">
                  ({AUTH_LABELS.REMEMBER_DETAILS})
                </span>
              </label>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}
