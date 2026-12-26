import { Suspense } from "react";
import { redirect } from "next/navigation";
import { SetupWizard } from "@/features/setup";
import { checkSetupStatus } from "./actions";
import { getCurrentSessionAction } from "@/features/auth/actions";
import { ROUTES } from "@/lib/routes";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Store Setup & Configuration | Shop POS",
  description: "Initial store setup and onboarding powered by local PostgreSQL database",
};

export default async function SetupPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  const { isInitialized } = await checkSetupStatus();
  if (isInitialized) {
    const session = await getCurrentSessionAction();
    if (!(mode === "edit" && session)) {
      redirect(session ? ROUTES.HOME : ROUTES.LOGIN);
    }
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <SetupWizard />
    </Suspense>
  );
}
