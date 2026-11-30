import * as React from "react";
import { cn } from "@/lib/utils";

export interface LoginCardProps {
  children: React.ReactNode;
  className?: string;
}

export function LoginCard({ children, className }: LoginCardProps) {
  return (
    <div
      className={cn(
        "w-full max-w-[380px] mx-auto rounded-md border border-border bg-card p-6 sm:p-8 shadow-sm backdrop-blur-xl transition-shadow",
        className
      )}
    >
      {children}
    </div>
  );
}
