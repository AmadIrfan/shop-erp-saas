"use client";

import * as React from "react";
import Link from "next/link";
import { showToast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";

export interface ProductDetailsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ProductDetailsError({ error, reset }: ProductDetailsErrorProps) {
  React.useEffect(() => {
    showToast.error("Failed to load product details", {
      id: "product-details-error-toast",
      description: error.message || "An unexpected error occurred while loading this product.",
    });
  }, [error]);

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="rounded-md border border-destructive/30 bg-destructive/5 p-8 flex flex-col items-center justify-center text-center space-y-3">
        <div className="h-10 w-10 rounded-sm bg-destructive/10 text-destructive flex items-center justify-center">
          <GoogleIcon name="error" className="text-xl" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-foreground">Product Information Unavailable</h2>
          <p className="text-xs text-muted-foreground mt-1 max-w-md">
            {error.message || "Could not retrieve details for this product from the database."}
          </p>
        </div>
        <div className="flex items-center gap-2 pt-2">
          <Link href={ROUTES.PRODUCTS}>
            <Button size="sm" variant="outline" className="text-xs h-8 rounded-md gap-1">
              <GoogleIcon name="arrow_back" className="text-sm" />
              <span>Back to Products</span>
            </Button>
          </Link>
          <Button
            size="sm"
            onClick={reset}
            className="text-xs h-8 rounded-md gap-1"
          >
            <GoogleIcon name="refresh" className="text-sm" />
            <span>Try Again</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

