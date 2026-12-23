import React from "react";
import { GoogleIcon } from "@/components/ui/google-icon";
import { HistoryBackButton } from "@/components/history-back-button";
import { SettingsSidebar } from "@/features/settings/components/settings-sidebar";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-[calc(100vw-1.5rem)] relative left-1/2 -translate-x-1/2 h-[calc(100vh-1rem)] bg-card border border-border rounded-md overflow-hidden flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 bg-card shrink-0">
        <div className="flex items-center gap-3">
          {/* <HistoryBackButton label="Back" fallbackHref="/" /> */}
          <div>
            <h1 className="text-sm font-bold text-foreground flex items-center gap-2">
              <GoogleIcon name="settings" className="text-primary text-base" />
              Settings &amp; Configuration
            </h1>
            <p className="text-[11px] text-muted-foreground">
              Centralized workspace for account, store, messaging, hardware, and system settings.
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-border bg-muted/20 p-2.5 overflow-y-auto">
          <SettingsSidebar />
        </aside>
        <section className="flex-1 min-w-0 p-3 sm:p-4 bg-background/40 overflow-y-auto">
          {children}
        </section>
      </div>
    </div>
  );
}
