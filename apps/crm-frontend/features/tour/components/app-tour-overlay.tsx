"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { TourStep } from "../types";

export interface AppTourOverlayProps {
  isOpen: boolean;
  steps: TourStep[];
  stepIndex: number;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
}

export function AppTourOverlay({
  isOpen,
  steps,
  stepIndex,
  onNext,
  onPrev,
  onSkip,
}: AppTourOverlayProps) {
  const [rect, setRect] = React.useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const current = steps[stepIndex];

  React.useEffect(() => {
    if (!isOpen || !current) return;
    const measure = () => {
      const el = document.querySelector(`[data-tour="${current.target}"]`) as HTMLElement | null;
      if (!el) {
        setRect(null);
        return;
      }
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      const r = el.getBoundingClientRect();
      setRect({ top: r.top - 4, left: r.left - 4, width: r.width + 8, height: r.height + 8 });
    };
    const t = setTimeout(measure, 60);
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", measure);
    };
  }, [isOpen, current]);

  React.useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSkip();
      else if (e.key === "ArrowRight" || e.key === "Enter") onNext();
      else if (e.key === "ArrowLeft") onPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onNext, onPrev, onSkip]);

  if (!isOpen || !current) return null;

  const isLast = stepIndex + 1 >= steps.length;
  const popoverTop = rect
    ? rect.top + rect.height + 180 < window.innerHeight
      ? rect.top + rect.height + 10
      : Math.max(16, rect.top - 165)
    : 80;
  const popoverLeft = rect
    ? Math.min(Math.max(16, rect.left), Math.max(16, window.innerWidth - 340))
    : 24;

  return (
    <div className="fixed inset-0 z-50 pointer-events-auto">
      <div className="fixed inset-0 bg-black/55" onClick={onSkip} />

      {rect && (
        <div
          className="fixed rounded-md ring-2 ring-primary bg-transparent shadow-[0_0_0_9999px_rgba(0,0,0,0.55)] pointer-events-none transition-all duration-150"
          style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
        />
      )}

      <Card
        className="fixed w-80 p-3.5 bg-card border-primary/50 rounded-md shadow-xl space-y-2.5 z-50"
        style={{ top: popoverTop, left: popoverLeft }}
      >
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary" className="text-[10px] font-mono">
            Step {stepIndex + 1} / {steps.length}
          </Badge>
          {current.hotkey && (
            <kbd className="px-1.5 py-0.5 rounded-sm bg-muted border border-border text-[10px] font-mono">
              {current.hotkey}
            </kbd>
          )}
        </div>

        <div className="space-y-1">
          <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <GoogleIcon name="tour" className="text-sm text-primary" />
            {current.title}
          </h4>
          <p className="text-[11px] text-muted-foreground leading-relaxed">{current.description}</p>
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-border/60">
          <Button type="button" variant="ghost" size="sm" onClick={onSkip}>
            Skip
          </Button>
          <div className="flex items-center gap-1.5">
            {stepIndex > 0 && (
              <Button type="button" variant="outline" size="sm" onClick={onPrev}>
                Back
              </Button>
            )}
            <Button type="button" size="sm" onClick={onNext}>
              {isLast ? "Finish" : "Next"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
