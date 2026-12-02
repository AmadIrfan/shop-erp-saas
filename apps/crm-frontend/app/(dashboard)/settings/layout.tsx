import React from "react";
import { GoogleIcon } from "@/components/ui/google-icon";
import { HistoryBackButton } from "@/components/history-back-button";
import { SettingsSidebar } from "@/features/settings/components/settings-sidebar";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full min-h-[calc(100vh-5rem)] bg-card border border-border rounded-md overflow-hidden flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 bg-card">
        <div className="flex items-center gap-3">
          <HistoryBackButton label="Back" fallbackHref="/" />
          <div>
            <h1 className="text-base font-bold text-foreground flex items-center gap-2">
              <GoogleIcon name="settings" className="text-primary text-lg" />
              Settings &amp; Configuration
            </h1>
            <p className="text-xs text-muted-foreground">
              Centralized workspace for account, store, messaging, hardware, and system settings.
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-border bg-muted/20 p-3">
          <SettingsSidebar />
        </aside>
        <section className="lg:col-span-9 p-4 sm:p-6 bg-background/40">{children}</section>
      </div>
    </div>
  );
}
