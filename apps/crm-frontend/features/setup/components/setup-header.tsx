import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { STEP_NAMES, TOTAL_STEPS } from "../constants";
import type { SetupStep } from "@/types/contracts";

export interface SetupHeaderProps {
  currentStep: number | "backup" | "gateway";
  setupSteps?: SetupStep[];
}

export function SetupHeader({ currentStep, setupSteps }: SetupHeaderProps) {
  const isBackup = currentStep === "backup";
  const total = setupSteps && setupSteps.length > 0 ? setupSteps.length : TOTAL_STEPS;
  const dbStep = typeof currentStep === "number" && setupSteps
    ? setupSteps.find((s) => s.stepNumber === currentStep)
    : null;

  const stepInfo = isBackup
    ? {
        title: "Restore Store from Backup",
        desc: "Import a previously exported JSON backup file to restore store configuration and ledgers.",
      }
    : dbStep
    ? {
        title: dbStep.title,
        desc: dbStep.subtitle,
      }
    : typeof currentStep === "number"
    ? {
        title: STEP_NAMES[currentStep] || `Step ${currentStep}`,
        desc: "Configure store parameters, operational workflows, and system preferences.",
      }
    : {
        title: "Setup Wizard",
        desc: "Configure your store settings.",
      };

  return (
    <div className="space-y-2 pb-2">
      <div className="flex items-center gap-2.5">
        <Badge variant="outline" className="text-[11px] font-semibold text-primary border-primary/30">
          {isBackup ? "Backup Recovery" : `Step ${currentStep} of ${total}`}
        </Badge>
      </div>
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
        {stepInfo.title}
      </h1>
      <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
        {stepInfo.desc}
      </p>
    </div>
  );
}
