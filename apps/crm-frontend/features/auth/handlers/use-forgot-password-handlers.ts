"use client";

import * as React from "react";
import { apiClient } from "@/lib/api-client";
import { checkIdentifierAction, resetPasswordWithPinAction } from "../actions";
import { INITIAL_FORGOT_PASSWORD_STATE } from "../constants";
import type {
  ForgotPasswordComponentState,
  ForgotPasswordValues,
  ResetPasswordWithPinValues,
} from "../types";

export function useForgotPasswordHandlers() {
  const [state, setState] = React.useState<ForgotPasswordComponentState>(
    INITIAL_FORGOT_PASSWORD_STATE
  );

  const handleIdentifierSubmit = React.useCallback(
    async (
      values: ForgotPasswordValues,
      setSubmitting: (isSubmitting: boolean) => void
    ) => {
      setState((prev) => ({ ...prev, isSubmitting: true }));

      const res = await apiClient.execute(
        () => checkIdentifierAction(values.identifier),
        {
          loadingMessage: "Verifying account identifier...",
          toastId: "forgot-pwd-check-toast",
        }
      );

      setSubmitting(false);

      if (res.success) {
        setState((prev) => ({
          ...prev,
          isSubmitting: false,
          step: "reset",
          identifier: values.identifier,
        }));
      } else {
        setState((prev) => ({ ...prev, isSubmitting: false }));
      }
    },
    []
  );

  const handleResetPasswordSubmit = React.useCallback(
    async (
      values: ResetPasswordWithPinValues,
      setSubmitting: (isSubmitting: boolean) => void
    ) => {
      setState((prev) => ({ ...prev, isSubmitting: true }));

      const res = await apiClient.execute(
        () =>
          resetPasswordWithPinAction({
            identifier: state.identifier,
            pinCode: values.pinCode,
            newPassword: values.newPassword,
          }),
        {
          loadingMessage: "Verifying PIN and updating password in database...",
          successMessage: "Password updated successfully!",
          toastId: "forgot-pwd-reset-toast",
        }
      );

      setSubmitting(false);

      if (res.success) {
        setState((prev) => ({
          ...prev,
          isSubmitting: false,
          step: "success",
          successMessage: res.message || "Password successfully reset!",
        }));
      } else {
        setState((prev) => ({ ...prev, isSubmitting: false }));
      }
    },
    [state.identifier]
  );

  const handleBackToIdentifier = React.useCallback(() => {
    setState((prev) => ({
      ...prev,
      step: "identifier",
      isSubmitting: false,
    }));
  }, []);

  return {
    state,
    handleIdentifierSubmit,
    handleResetPasswordSubmit,
    handleBackToIdentifier,
  };
}
