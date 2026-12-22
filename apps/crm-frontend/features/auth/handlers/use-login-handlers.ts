"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import { checkIdentifierAction, signInAction } from "../actions";
import { INITIAL_LOGIN_STATE } from "../constants";
import type {
  LoginComponentState,
  LoginIdentifierValues,
  LoginPasswordValues,
} from "../types";

export function useLoginHandlers() {
  const router = useRouter();
  const [state, setState] = React.useState<LoginComponentState>(INITIAL_LOGIN_STATE);

  const handleIdentifierSubmit = React.useCallback(
    async (
      values: LoginIdentifierValues,
      setSubmitting: (isSubmitting: boolean) => void
    ) => {
      setState((prev) => ({ ...prev, isSubmitting: true }));

      const res = await apiClient.execute(
        () => checkIdentifierAction(values.identifier),
        {
          loadingMessage: "Verifying account...",
          toastId: "auth-identifier-toast",
        }
      );

      setSubmitting(false);

      if (res.success) {
        setState((prev) => ({
          ...prev,
          step: "password",
          identifier: values.identifier,
          isSubmitting: false,
        }));
      } else {
        setState((prev) => ({ ...prev, isSubmitting: false }));
      }
    },
    []
  );

  const handlePasswordSubmit = React.useCallback(
    async (
      values: LoginPasswordValues,
      setSubmitting: (isSubmitting: boolean) => void
    ) => {
      setState((prev) => ({ ...prev, isSubmitting: true }));

      const res = await apiClient.execute(
        () =>
          signInAction({
            identifier: state.identifier || values.identifier,
            password: values.password,
          }),
        {
          loadingMessage: "Signing in...",
          successMessage: "Signed in successfully!",
          toastId: "auth-login-toast",
        }
      );

      setSubmitting(false);

      if (res.success) {
        setTimeout(() => {
          router.replace(ROUTES.HOME);
        }, 800);
      } else {
        setState((prev) => ({ ...prev, isSubmitting: false }));
      }
    },
    [router, state.identifier]
  );

  const handleChangeIdentifier = React.useCallback(() => {
    setState((prev) => ({
      ...prev,
      step: "identifier",
      isSubmitting: false,
    }));
  }, []);

  const handleToggleHelp = React.useCallback(() => {
    setState((prev) => ({ ...prev, showHelp: !prev.showHelp }));
  }, []);

  const handleTogglePassword = React.useCallback(() => {
    setState((prev) => ({ ...prev, showPassword: !prev.showPassword }));
  }, []);

  return {
    state,
    handleIdentifierSubmit,
    handlePasswordSubmit,
    handleChangeIdentifier,
    handleToggleHelp,
    handleTogglePassword,
  };
}

