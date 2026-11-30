"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { SETUP_STEPS } from "../constants";
import type { SetupStep } from "@/types/contracts";

export interface StepStepperProps {
  currentStep: number | "backup" | "gateway";
  onSelectStep: (step: number | "backup" | "gateway") => void;
  setupSteps?: SetupStep[];
}

export function StepStepper({ currentStep, onSelectStep, setupSteps }: StepStepperProps) {
  if (currentStep === "gateway") {
    return null;
  }

  const isBackup = currentStep === "backup";

  if (isBackup) {
    return (
      <div className="flex items-center justify-between p-3 rounded-md border border-indigo-500/30 bg-indigo-500/10 text-xs shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-sm bg-indigo-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
            <GoogleIcon name="cloud_download" className="text-base" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Restore from Backup Mode</p>
            <p className="text-[11px] text-muted-foreground">Restoring store catalog and settings from JSON snapshot</p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onSelectStep("gateway")}
          className="h-7 px-2.5 rounded-sm text-xs font-medium"
        >
          Start Options
        </Button>
      </div>
    );
  }

  const stepsToRender = setupSteps && setupSteps.length > 0
    ? setupSteps.map((s) => ({
        step: s.stepNumber,
        label: s.title,
        desc: s.subtitle,
        icon: s.icon,
      }))
    : SETUP_STEPS;

  return (
    <div className="w-full flex items-center justify-between gap-4">
      <nav aria-label="Setup Progress" className="flex-1 min-w-0">
        <div className="flex items-center justify-between relative">
          {stepsToRender.map((s, index) => {
            const isPassed = typeof currentStep === "number" && currentStep > s.step;
            const isActive = currentStep === s.step;
            const isClickable = typeof currentStep === "number" && s.step <= currentStep;

            return (
              <React.Fragment key={s.step}>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={!isClickable}
                  onClick={() => isClickable && onSelectStep(s.step)}
                  className={`h-auto p-0 hover:bg-transparent flex items-center gap-2 text-left group transition-all select-none ${
                    isClickable ? "cursor-pointer" : "cursor-default opacity-60"
                  }`}
                >
                  <div
                    className={`h-7 w-7 rounded-sm flex items-center justify-center text-xs font-bold transition-all ${
                      isPassed
                        ? "bg-primary text-primary-foreground"
                        : isActive
                        ? "bg-primary text-primary-foreground ring-2 ring-primary/30"
                        : "bg-muted text-muted-foreground border border-border"
                    }`}
                  >
                    {isPassed ? (
                      <GoogleIcon name="check" className="text-sm font-bold" />
                    ) : (
                      <span>{s.step}</span>
                    )}
                  </div>

                  <div className="hidden xl:flex flex-col">
                    <span
                      className={`text-xs font-semibold leading-tight transition-colors ${
                        isActive
                          ? "text-foreground"
                          : isPassed
                          ? "text-foreground/90 group-hover:text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {s.label}
                    </span>
                    <span className="text-[10px] text-muted-foreground/80 leading-tight truncate max-w-[110px]">
                      {s.desc}
                    </span>
                  </div>
                </Button>

                {index < stepsToRender.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-1.5 sm:mx-3 transition-colors ${
                      typeof currentStep === "number" && currentStep > s.step
                        ? "bg-primary"
                        : "bg-border"
                    }`}
                    aria-hidden="true"
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
