"use client";

import * as React from "react";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";

export function useDashboardHotkeys(router: AppRouterInstance): void {
  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "F1") {
        e.preventDefault();
        router.push("/pos");
      } else if (e.altKey && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        router.push("/customers/khata");
      } else if (e.altKey && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        router.push("/products");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);
}

