"use client";

import * as React from "react";
import { GoogleIcon } from "@/components/ui/google-icon";

export interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="en" className="dark h-full">
      <body className="min-h-full flex flex-col items-center justify-center bg-background text-foreground p-6 font-sans">
        <div className="w-full max-w-md p-6 rounded-2xl bg-card border border-border shadow-2xl text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
            <GoogleIcon name="crisis_alert" className="text-2xl" />
          </div>
          <h2 className="text-lg font-bold text-foreground">Critical System Error</h2>
          <p className="text-xs text-zinc-400">
            A fundamental layout or runtime exception disrupted the application.
          </p>
          <div className="p-3 rounded-lg bg-black text-rose-300 font-mono text-xs text-left overflow-auto max-h-32">
            {error.message || "Unknown root layout exception"}
          </div>
          <button
            onClick={() => reset()}
            className="w-full py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-colors"
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
