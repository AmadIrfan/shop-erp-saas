import React from "react";
import { LoadingState } from "@/components/ui/loading-state";

export default function CategoryDetailsLoading() {
  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto min-h-[60vh] flex items-center justify-center">
      <LoadingState size="lg" message="Loading category details and vertical hierarchy..." />
    </div>
  );
}

