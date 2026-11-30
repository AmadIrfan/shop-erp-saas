import type { Metadata } from "next";
import { LoginView } from "@/features/auth";

export const metadata: Metadata = {
  title: "Store Sign-In | Shop POS",
  description: "Sign in to your Shop POS retail and billing account.",
};

export default function LoginPage() {
  return <LoginView />;
}

