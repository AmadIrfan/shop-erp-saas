"use client";

import React, { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function SettingsTaxesError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { toast.error(error.message || "Failed to load tax & currency settings"); }, [error]);
  return (
    <Card className="p-6 text-center space-y-3 bg-card border-border rounded-md">
      <p className="text-sm font-semibold text-destructive">Unable to load Tax &amp; Currency Settings</p>
      <Button type="button" size="sm" onClick={reset}>Retry</Button>
    </Card>
  );
}
