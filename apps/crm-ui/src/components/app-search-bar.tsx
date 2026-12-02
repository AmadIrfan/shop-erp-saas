"use client";

import * as React from "react";
import { Input } from "./input";
import { Button } from "./button";
import { GoogleIcon } from "./google-icon";
import { cn } from "../lib/utils";

export interface AppSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  shortcutBadge?: string;
  isLoading?: boolean;
  autoFocus?: boolean;
  className?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

export function AppSearchBar({
  value,
  onChange,
  placeholder = "Search...",
  shortcutBadge,
  isLoading,
  autoFocus,
  className,
  onKeyDown,
}: AppSearchBarProps) {
  return (
    <div className={cn("relative flex items-center w-full", className)}>
      <GoogleIcon
        name="search"
        className="text-muted-foreground text-sm absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
      />
      <Input
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className={cn("h-8 pl-8 text-xs", value || shortcutBadge || isLoading ? "pr-14" : "pr-3")}
      />
      <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {isLoading && (
          <GoogleIcon name="progress_activity" className="text-xs text-muted-foreground animate-spin" />
        )}
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange("")}
            className="h-5 w-5 p-0 text-muted-foreground"
            aria-label="Clear search"
          >
            <GoogleIcon name="close" className="text-xs" />
          </Button>
        )}
        {shortcutBadge && !value && (
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded-sm bg-muted border border-border text-muted-foreground">
            {shortcutBadge}
          </kbd>
        )}
      </div>
    </div>
  );
}
