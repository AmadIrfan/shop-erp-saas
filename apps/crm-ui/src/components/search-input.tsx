"use client";

import * as React from "react";
import { DynamicIcon } from "./app-icon";
import { GoogleIcon } from "./google-icon";
import { cn } from "../lib/utils";

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  placeholder?: string;
  shortcut?: string;
  autoRegisterShortcut?: boolean;
  countBadge?: { filtered: number; total: number };
  icon?: string;
  className?: string;
  inputClassName?: string;
  onClear?: () => void;
  id?: string;
  autoFocus?: boolean;
  disabled?: boolean;
}

export function SearchInput({
  value,
  onChange,
  onKeyDown,
  placeholder = "Search...",
  shortcut,
  autoRegisterShortcut = true,
  countBadge,
  icon = "search",
  className,
  inputClassName,
  onClear,
  id,
  autoFocus = false,
  disabled = false,
}: SearchInputProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!shortcut || !autoRegisterShortcut) return;

    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcut, autoRegisterShortcut]);

  const handleClear = React.useCallback(() => {
    onChange("");
    onClear?.();
    inputRef.current?.focus();
  }, [onChange, onClear]);

  return (
    <div
      className={cn(
        "relative flex items-center w-full rounded-md border border-border bg-card/80 shadow-2xs transition-colors focus-within:ring-1 focus-within:ring-primary/40 focus-within:border-primary/80 group",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
        <DynamicIcon name={icon} className="text-xs" />
      </div>

      <input
        ref={inputRef}
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={autoFocus}
        className={cn(
          "h-8 w-full pl-8 pr-16 text-xs font-normal text-foreground bg-transparent placeholder:text-muted-foreground/70 focus:outline-none",
          inputClassName
        )}
      />

      <div className="absolute right-2 flex items-center gap-1.5 pointer-events-none">
        {countBadge && value.trim().length > 0 && (
          <span className="shrink-0 px-1.5 py-0.5 rounded-sm bg-muted/60 border border-border text-[10px] font-mono text-muted-foreground select-none">
            {countBadge.filtered}/{countBadge.total}
          </span>
        )}

        {value.length > 0 ? (
          <button
            type="button"
            onClick={handleClear}
            className="p-0.5 rounded-sm text-muted-foreground hover:text-foreground hover:bg-accent/80 pointer-events-auto transition-colors"
            title="Clear search"
          >
            <GoogleIcon name="close" className="text-xs block" />
          </button>
        ) : (
          shortcut && (
            <kbd className="hidden sm:inline-flex items-center px-1 py-0.5 rounded-xs border border-border bg-muted/50 text-[9px] font-mono text-muted-foreground">
              {shortcut}
            </kbd>
          )
        )}
      </div>
    </div>
  );
}
