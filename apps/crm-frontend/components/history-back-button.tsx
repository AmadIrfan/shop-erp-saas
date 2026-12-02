"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";

export function HistoryBackButton({ label = "Back", fallbackHref = "/" }: { label?: string; fallbackHref?: string }) {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleBack}>
      <GoogleIcon name="arrow_back" className="text-sm" />
      <span>{label}</span>
    </Button>
  );
}
