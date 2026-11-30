"use client";

import * as React from "react";
import { useTheme } from "./theme-provider";
import { GoogleIcon } from "./google-icon";
import { Button } from "./button";
import { cn } from "../lib/utils";

export interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={toggleTheme}
      className={cn(
        "h-9 px-2.5 gap-2 border-border bg-card/60 hover:bg-accent text-foreground transition-all duration-200 shadow-sm",
        !showLabel && "w-9 px-0 justify-center",
        className
      )}
      title={`Switch to ${isDark ? "Light (White)" : "Dark"} mode`}
      aria-label={`Switch to ${isDark ? "Light" : "Dark"} mode`}
    >
      <GoogleIcon
        name={isDark ? "light_mode" : "dark_mode"}
        className={cn(
          "text-lg transition-transform duration-300",
          isDark ? "text-amber-400 rotate-0" : "text-indigo-600 rotate-180"
        )}
      />
      {showLabel && (
        <span className="text-xs font-medium">
          {isDark ? "Light Mode" : "Dark Mode"}
        </span>
      )}
    </Button>
  );
}
