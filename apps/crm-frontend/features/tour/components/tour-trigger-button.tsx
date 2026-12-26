"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";

export function TourTriggerButton({ onClick }: { onClick: () => void }) {
  return (
    <Button type="button" variant="outline" size="sm" onClick={onClick} title="Start interactive page tour">
      <GoogleIcon name="help" className="text-sm text-primary" />
      <span>Tour</span>
    </Button>
  );
}
