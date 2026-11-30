"use client";

import * as React from "react";
import { Toaster } from "sonner";
import { TooltipProvider, ThemeProvider, useTheme } from "@shops/crm-ui";

function ThemeSyncAndToaster() {
  const { resolvedTheme, setTheme } = useTheme();

  React.useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "shop_crm_theme" && (e.newValue === "light" || e.newValue === "dark")) {
        setTheme(e.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [setTheme]);

  return (
    <Toaster
      theme={resolvedTheme}
      position="top-right"
      toastOptions={{
        unstyled: true,
        className: "w-full max-w-sm pointer-events-auto",
      }}
    />
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <TooltipProvider delayDuration={150}>
        {children}
        <ThemeSyncAndToaster />
      </TooltipProvider>
    </ThemeProvider>
  );
}
