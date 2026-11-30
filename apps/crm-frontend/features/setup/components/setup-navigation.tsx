import * as React from "react";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";

export interface SetupNavigationProps {
  currentStep: number;
  totalSteps: number;
  isSubmitting: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSubmit?: () => void;
}

const NEXT_STEP_LABELS: Record<number, string> = {
  1: "Shop & Godowns",
  2: "POS & Payments",
  3: "Cashier Hotkeys",
  4: "Master Security & Backup",
};

export function SetupNavigation({
  currentStep,
  totalSteps,
  isSubmitting,
  onPrev,
  onNext,
  onSubmit,
}: SetupNavigationProps) {
  return (
    <div className="flex items-center justify-between pt-6 border-t border-border">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onPrev}
        className="gap-1.5 text-xs h-9 cursor-pointer"
      >
        <GoogleIcon name="arrow_back" className="text-sm" />
        <span>{currentStep === 1 ? "Start Options" : "Previous Step"}</span>
      </Button>

      {currentStep < totalSteps ? (
        <Button
          type="button"
          variant="default"
          size="sm"
          onClick={onNext}
          className="gap-1.5 text-xs ml-auto h-9 font-medium shadow-sm shadow-primary/20 cursor-pointer"
        >
          <span>Next: {NEXT_STEP_LABELS[currentStep] || "Continue"}</span>
          <GoogleIcon name="arrow_forward" className="text-sm" />
        </Button>
      ) : (
        <Button
          type="submit"
          form="setup-form"
          variant="default"
          size="sm"
          disabled={isSubmitting}
          onClick={onSubmit}
          className="gap-1.5 text-xs ml-auto h-9 font-semibold shadow-md shadow-primary/25 cursor-pointer"
        >
          {isSubmitting ? (
            <span className="inline-block w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
          ) : (
            <GoogleIcon name="check_circle" className="text-sm" />
          )}
          <span>{isSubmitting ? "Initializing Store..." : "Complete Setup & Launch Store"}</span>
        </Button>
      )}
    </div>
  );
}
