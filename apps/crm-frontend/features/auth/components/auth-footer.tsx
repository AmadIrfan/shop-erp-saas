import * as React from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ROUTES } from "@/lib/routes";
import { AUTH_LABELS } from "../constants";

export function AuthFooter() {
  return (
    <footer className="w-full max-w-[420px] mx-auto mt-8 pb-10 flex flex-col items-center text-center text-[11px] text-muted-foreground select-none">
      {/* Subtle theme divider */}
      <div className="w-full h-px bg-gradient-to-r from-transparent via-border to-transparent mb-6" />

      <div className="flex items-center gap-6 mb-3">
        <Link
          href={ROUTES.SETUP}
          className="hover:text-foreground hover:underline transition-colors"
        >
          {AUTH_LABELS.FOOTER_CONDITIONS}
        </Link>
        <Link
          href={ROUTES.SETUP}
          className="hover:text-foreground hover:underline transition-colors"
        >
          {AUTH_LABELS.FOOTER_PRIVACY}
        </Link>
        <Link
          href={ROUTES.SETUP}
          className="hover:text-foreground hover:underline transition-colors"
        >
          {AUTH_LABELS.FOOTER_HELP}
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <span>{AUTH_LABELS.COPYRIGHT}</span>
        <ThemeToggle />
      </div>
    </footer>
  );
}
