"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";

export interface PageBackButtonProps {
  href: string;
  label?: string;
}

export function PageBackButton({ href, label = "Back" }: PageBackButtonProps) {
  const router = useRouter();
  const displayLabel = label === "Dashboard" ? "Back" : label;

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push(href);
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleBack} title="Back (Alt+Left)" className="h-7 px-2 text-xs gap-1 shrink-0">
      <GoogleIcon name="arrow_back" className="text-xs" />
      <span>{displayLabel}</span>
    </Button>
  );
}
