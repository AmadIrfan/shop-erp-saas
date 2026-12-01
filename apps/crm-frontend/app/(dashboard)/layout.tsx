import * as React from "react";
import { redirect } from "next/navigation";
import { checkSetupStatus } from "@/app/setup/actions";
import { getCurrentSessionAction } from "@/features/auth/actions";
import { ShortcutsProvider, KeyboardShortcutsDialog } from "@/features/shortcuts";
import { fetchKeyboardShortcutsAction } from "@/features/shortcuts/actions";
import { ROUTES } from "@/lib/routes";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isInitialized } = await checkSetupStatus();
  if (!isInitialized) {
    redirect(ROUTES.SETUP);
  }

  const session = await getCurrentSessionAction();
  if (!session) {
    redirect(ROUTES.LOGIN);
  }

  const scRes = await fetchKeyboardShortcutsAction();
  const initialShortcuts = scRes.success && scRes.data ? scRes.data : undefined;

  return (
    <ShortcutsProvider initialShortcuts={initialShortcuts}>
      <div className="min-h-screen w-full flex flex-col bg-background text-foreground font-sans">
        <main className="flex-1 w-full px-3 py-2">
          <div className="max-w-7xl mx-auto w-full space-y-2">{children}</div>
        </main>
      </div>
      <KeyboardShortcutsDialog />
    </ShortcutsProvider>
  );
}
