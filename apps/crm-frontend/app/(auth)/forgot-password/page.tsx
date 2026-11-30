import type { Metadata } from "next";
import { ForgotPasswordView } from "@/features/auth";

export const metadata: Metadata = {
  title: "Password Recovery | Shop POS",
  description: "Reset your master password using your verified offline PIN.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordView />;
}

