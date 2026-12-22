import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginView } from "@/features/auth";
import { getCurrentSessionAction } from "@/features/auth/actions";
import { ROUTES } from "@/lib/routes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Store Sign-In | Shop POS",
  description: "Sign in to your Shop POS retail and billing account.",
};

export default async function LoginPage() {
  const session = await getCurrentSessionAction().catch(() => null);
  if (session) {
    redirect(ROUTES.HOME);
  }
  return <LoginView />;
}

