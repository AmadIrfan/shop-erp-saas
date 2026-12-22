"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";

export function WindowControls() {
  return (
    <div className="flex items-center pl-1 border-l border-border">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => window.electronAPI?.minimize()}
        className="h-7 w-7 text-muted-foreground hover:text-foreground"
        title="Minimize"
      >
        <GoogleIcon name="minimize" className="text-sm" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => window.electronAPI?.maximize()}
        className="h-7 w-7 text-muted-foreground hover:text-foreground"
        title="Maximize / Restore"
      >
        <GoogleIcon name="crop_square" className="text-xs" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => window.electronAPI?.close()}
        className="h-7 w-7 text-muted-foreground hover:bg-destructive hover:text-destructive-foreground"
        title="Close Window"
      >
        <GoogleIcon name="close" className="text-sm" />
      </Button>
    </div>
  );
}
