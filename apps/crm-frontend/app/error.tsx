"use client";

import * as React from "react";
import Link from "next/link";
import { showToast } from "@/lib/toast";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";

export interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  React.useEffect(() => {
    console.error("[App Error Boundary Caught]:", error);
    showToast.error("Application encountered an unexpected error", {
      id: "app-error-boundary-toast",
      description: error.message || "Please try resetting the application state.",
    });
  }, [error]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background ambient red/purple warning glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[550px] h-[300px] bg-gradient-to-r from-rose-600/20 via-purple-600/15 to-indigo-600/10 blur-[130px] pointer-events-none -z-10" />

      <Card className="w-full max-w-lg border-rose-500/30 bg-card/70 backdrop-blur-2xl shadow-2xl">
        <CardHeader className="text-center pb-3">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-2 shadow-lg shadow-rose-500/10">
            <GoogleIcon name="error" className="text-3xl" />
          </div>
          <CardTitle className="text-xl font-bold tracking-tight text-foreground">
            Something went wrong
          </CardTitle>
          <CardDescription className="text-xs text-zinc-400">
            An unhandled runtime error was intercepted by the system boundary.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-border/60 text-xs font-mono text-rose-300 break-words max-h-36 overflow-y-auto">
            {error.message || "Unknown application exception occurred."}
          </div>

          {error.digest && (
            <p className="text-[11px] text-zinc-500 text-center font-mono">
              Digest ID: <span className="text-zinc-400">{error.digest}</span>
            </p>
          )}
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row gap-2 pt-2">
          <Button
            onClick={() => reset()}
            variant="default"
            className="w-full sm:w-1/2 gap-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-xs font-semibold shadow-lg shadow-indigo-500/20"
          >
            <GoogleIcon name="refresh" className="text-base" />
            <span>Try Again</span>
          </Button>

          <Button
            asChild
            variant="outline"
            className="w-full sm:w-1/2 gap-1.5 border-border/80 text-xs text-zinc-300 hover:text-white"
          >
            <Link href="/">
              <GoogleIcon name="home" className="text-base text-zinc-400" />
              <span>Back to Home</span>
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
