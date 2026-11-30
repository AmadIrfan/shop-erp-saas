"use client";

import * as React from "react";
import { showToast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";

export interface ProductsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ProductsError({ error, reset }: ProductsErrorProps) {
  React.useEffect(() => {
    showToast.error("Failed to load products catalog", {
      id: "products-error-toast",
      description: error.message || "An unexpected error occurred while loading inventory data.",
    });
  }, [error]);

  return (
    <div className="p-4 sm:p-6 max-w-[1600px] mx-auto">
      <div className="rounded-md border border-destructive/30 bg-destructive/5 p-8 flex flex-col items-center justify-center text-center space-y-3">
        <div className="h-10 w-10 rounded-sm bg-destructive/10 text-destructive flex items-center justify-center">
          <GoogleIcon name="error" className="text-xl" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-foreground">Catalog Unavailable</h2>
          <p className="text-xs text-muted-foreground mt-1 max-w-md">
            {error.message || "Could not retrieve products from the server. Ensure the backend API is active."}
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={reset}
          className="text-xs h-8 rounded-md cursor-pointer border-border hover:bg-destructive/10 hover:text-destructive"
        >
          <GoogleIcon name="refresh" className="text-sm mr-1" />
          <span>Retry Loading Catalog</span>
        </Button>
      </div>
    </div>
  );
}

