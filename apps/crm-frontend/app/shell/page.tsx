import * as React from "react";
import { getStoreConfig } from "@/app/setup/actions";
import { getCurrentSessionAction } from "@/features/auth/actions";
import { WorkspaceTabBar } from "@/features/dashboard";
import { ShortcutsProvider } from "@/features/shortcuts";
import { fetchKeyboardShortcutsAction } from "@/features/shortcuts/actions";

export const dynamic = "force-dynamic";

export default async function ElectronShellPage() {
  const [store, session, scRes] = await Promise.all([
    getStoreConfig().catch(() => null),
    getCurrentSessionAction().catch(() => null),
    fetchKeyboardShortcutsAction().catch(() => ({ success: false as const, error: "" })),
  ]);

  const initialShortcuts = scRes.success && "data" in scRes && scRes.data ? scRes.data : [];

  return (
    <ShortcutsProvider initialShortcuts={initialShortcuts}>
      <div className="h-screen w-full overflow-hidden bg-background text-foreground font-sans">
        <WorkspaceTabBar store={store} session={session} />
      </div>
    </ShortcutsProvider>
  );
}
