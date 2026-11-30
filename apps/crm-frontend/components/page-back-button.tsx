"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";

export interface PageBackButtonProps {
  href: string;
  label?: string;
}

export function PageBackButton({ href, label = "Back" }: PageBackButtonProps) {
  return (
    <Button asChild variant="outline" size="sm" className="h-7 px-2 text-xs gap-1 shrink-0">
      <Link href={href} title={`Back to ${label} (Alt+Left)`}>
        <GoogleIcon name="arrow_back" className="text-xs" />
        <span>{label}</span>
      </Link>
    </Button>
  );
}
