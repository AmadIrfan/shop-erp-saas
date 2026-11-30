import * as React from "react";
import { AuthLogo } from "./auth-logo";

export function AuthHeader() {
  return (
    <header className="flex flex-col items-center justify-center pt-10 pb-6">
      <AuthLogo />
    </header>
  );
}
