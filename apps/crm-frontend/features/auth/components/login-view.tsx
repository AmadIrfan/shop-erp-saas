"use client";

import * as React from "react";
import { AuthHeader } from "./auth-header";
import { AuthFooter } from "./auth-footer";
import { LoginCard } from "./login-card";
import { LoginStepIdentifier } from "./login-step-identifier";
import { LoginStepPassword } from "./login-step-password";
import { useLoginHandlers } from "../handlers/use-login-handlers";

export function LoginView() {
  const {
    state,
    handleIdentifierSubmit,
    handlePasswordSubmit,
    handleChangeIdentifier,
    handleToggleHelp,
    handleTogglePassword,
  } = useLoginHandlers();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-foreground px-4">
      <div>
        <AuthHeader />

        <main className="w-full flex justify-center pb-8">
          <LoginCard>
            {state.step === "identifier" ? (
              <LoginStepIdentifier
                initialIdentifier={state.identifier}
                isSubmitting={state.isSubmitting}
                showHelp={state.showHelp}
                onSubmit={handleIdentifierSubmit}
                onToggleHelp={handleToggleHelp}
              />
            ) : (
              <LoginStepPassword
                identifier={state.identifier}
                isSubmitting={state.isSubmitting}
                showPassword={state.showPassword}
                onChangeIdentifier={handleChangeIdentifier}
                onTogglePassword={handleTogglePassword}
                onSubmit={handlePasswordSubmit}
              />
            )}
          </LoginCard>
        </main>
      </div>

      <AuthFooter />
    </div>
  );
}

