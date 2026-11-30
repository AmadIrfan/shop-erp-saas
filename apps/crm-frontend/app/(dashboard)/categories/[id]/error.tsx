"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";

export default function CategoryDetailsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto min-h-[60vh] flex items-center justify-center">
      <Card className="p-8 max-w-md w-full text-center border-dashed rounded-md bg-card shadow-sm space-y-3">
        <div className="h-12 w-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
          <GoogleIcon name="error" className="text-2xl" />
        </div>
        <h3 className="text-base font-bold text-foreground">Failed to Load Category Details</h3>
        <p className="text-xs text-muted-foreground">{error.message || "An unexpected error occurred."}</p>
        <div className="flex items-center justify-center gap-2 pt-2">
          <Button size="sm" variant="outline" onClick={reset} className="text-xs h-8">
            Try Again
          </Button>
          <Link href={ROUTES.CATEGORIES}>
            <Button size="sm" className="text-xs h-8">
              Back to Categories
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

