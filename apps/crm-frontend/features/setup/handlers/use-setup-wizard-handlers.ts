"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { showToast } from "@/lib/toast";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import {
  submitFirstTimeSetup,
  fetchSetupDraftAction,
  saveSetupDraftAction,
  discardSetupDraftAction,
} from "@/app/setup/actions";
import { TOTAL_STEPS } from "../constants";
import { validateStepValues } from "../validation/step-validator";
import {
  getLocalSetupDraft,
  saveLocalSetupDraft,
  clearLocalSetupDraft,
  hasValidStep1Data,
  buildSetupPayload,
  mergeSetupDrafts,
} from "../lib/setup-draft-storage";
import type { SetupFormValues, SetupDraftProgress } from "../types";

export function useSetupWizardHandlers() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const stepParam = searchParams.get("step");
  const currentStep: number | "backup" | "gateway" =
    stepParam === "backup" ? "backup"
      : stepParam === "gateway" || !stepParam ? "gateway"
      : Math.min(Math.max(Number(stepParam) || 1, 1), TOTAL_STEPS);

  const [activeDraft, setActiveDraft] = React.useState<SetupDraftProgress | null>(null);
  const [isDraftLoading, setIsDraftLoading] = React.useState(true);
  const debounceTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  // 1. Dual Hydration on mount: Instant LocalStorage + Async PostgreSQL Sync
  React.useEffect(() => {
    let isMounted = true;
    async function loadDraft() {
      const local = getLocalSetupDraft();
      if (local && isMounted) {
        setActiveDraft({
          id: "local_draft",
          currentStep: typeof currentStep === "number" ? currentStep : 1,
          gatewayMode: "fresh",
          formData: local,
          completedSteps: [],
          lastSavedAt: new Date(),
        });
      }

      try {
        const draft = await fetchSetupDraftAction();
        if (isMounted && draft?.formData && !draft.isCompleted) {
          const merged = mergeSetupDrafts(local, draft.formData);
          saveLocalSetupDraft(merged);
          setActiveDraft({
            id: draft.id,
            currentStep: draft.currentStep,
            gatewayMode: draft.gatewayMode,
            formData: merged,
            completedSteps: (draft.completedSteps as number[]) || [],
            lastSavedAt: draft.lastSavedAt,
          });
        }
      } finally {
        if (isMounted) setIsDraftLoading(false);
      }
    }
    loadDraft();
    return () => {
      isMounted = false;
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Boundary Protection: Redirect to Step 1 if user hits ?step=2..5 with empty data on refresh
  React.useEffect(() => {
    if (!isDraftLoading && typeof currentStep === "number" && currentStep > 1) {
      if (!hasValidStep1Data(activeDraft?.formData || getLocalSetupDraft())) {
        router.replace("/setup?step=1");
      }
    }
  }, [currentStep, isDraftLoading, activeDraft, router]);

  const navigateToStep = React.useCallback(
    (step: number | "backup" | "gateway") => router.push(`/setup?step=${step}`),
    [router]
  );

  const handleNext = React.useCallback(
    async (values?: SetupFormValues) => {
      if (typeof currentStep !== "number") {
        navigateToStep(1);
        return;
      }
      if (values) {
        const val = validateStepValues(currentStep, values);
        if (!val.isValid) {
          showToast.error(val.error || "Please complete all required fields.", { id: "step-validation-error" });
          return;
        }
        saveLocalSetupDraft(values);
      }

      const nextStep = Math.min(currentStep + 1, TOTAL_STEPS);
      if (values) {
        const merged = { ...(activeDraft?.formData || {}), ...values };
        setActiveDraft((prev) => ({
          id: prev?.id || "draft",
          currentStep: nextStep,
          gatewayMode: prev?.gatewayMode || "fresh",
          formData: merged,
          completedSteps: [...(prev?.completedSteps || []), currentStep],
          lastSavedAt: new Date(),
        }));
        await saveSetupDraftAction({ currentStep: nextStep, formData: merged as unknown as Record<string, unknown> });
      }
      navigateToStep(nextStep);
    },
    [currentStep, navigateToStep, activeDraft]
  );

  const handlePrev = React.useCallback(() => {
    navigateToStep(typeof currentStep === "number" && currentStep > 1 ? currentStep - 1 : "gateway");
  }, [currentStep, navigateToStep]);

  const triggerAutoSave = React.useCallback((values: SetupFormValues) => {
    if (typeof currentStep !== "number") return;
    saveLocalSetupDraft(values);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      saveSetupDraftAction({ currentStep, formData: values as unknown as Record<string, unknown> });
    }, 1500);
  }, [currentStep]);

  const handleDiscardDraft = React.useCallback(async () => {
    clearLocalSetupDraft();
    await discardSetupDraftAction();
    setActiveDraft(null);
  }, []);

  const handleSubmit = React.useCallback(
    async (values: SetupFormValues, setSubmitting: (isSubmitting: boolean) => void) => {
      saveLocalSetupDraft(values);
      const merged = mergeSetupDrafts(getLocalSetupDraft(), activeDraft?.formData, values);

      const res = await apiClient.execute(() => submitFirstTimeSetup(buildSetupPayload(merged)), {
        loadingMessage: "Writing initial store parameters and audit trail...",
        successMessage: "Store successfully initialized! Launching...",
        toastId: "setup-toast",
      });

      setSubmitting(false);
      if (res.success) {
        clearLocalSetupDraft();
        setActiveDraft(null);
        setTimeout(() => router.push(ROUTES.HOME), 800);
      }
    },
    [activeDraft, router]
  );

  return {
    currentStep,
    activeDraft,
    isDraftLoading,
    navigateToStep,
    handleNext,
    handlePrev,
    handleSubmit,
    triggerAutoSave,
    handleDiscardDraft,
  };
}
