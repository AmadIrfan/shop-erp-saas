"use client";

import * as React from "react";
import { Formik, Form } from "formik";
import { useSetupMetadata } from "../hooks/use-setup-metadata";
import { useSetupWizardHandlers } from "../handlers/use-setup-wizard-handlers";
import { INITIAL_SETUP_VALUES, TOTAL_STEPS } from "../constants";
import { createValidationSchema } from "../validation/schema";
import { StepStepper } from "./step-stepper";
import { SetupHeader } from "./setup-header";
import { SetupGateway } from "./setup-gateway";
import { SetupResumeBanner } from "./setup-resume-banner";
import { StepStoreProfile } from "./step-store-profile";
import { StepStockLocations } from "./step-stock-locations";
import { StepPosBillingReceipt } from "./step-pos-billing-receipt";
import { StepKeyboardShortcuts } from "./step-keyboard-shortcuts";
import { StepSecurityBackup } from "./step-security-backup";
import { StepBackupImport } from "./step-backup-import";
import { ThermalReceiptPreview } from "./thermal-receipt-preview";
import { SetupNavigation } from "./setup-navigation";
import type { SetupFormValues } from "../types";

export function SetupWizard() {
  const meta = useSetupMetadata();
  const {
    currentStep,
    activeDraft,
    isDraftLoading,
    navigateToStep,
    handleNext,
    handlePrev,
    handleSubmit,
    triggerAutoSave,
    handleDiscardDraft,
  } = useSetupWizardHandlers();

  const draftFormData = activeDraft?.formData;
  const formInitialValues = React.useMemo<SetupFormValues>(() => {
    if (draftFormData) {
      return { ...INITIAL_SETUP_VALUES, ...draftFormData };
    }
    return INITIAL_SETUP_VALUES;
  }, [draftFormData]);

  const handleResumeDraft = React.useCallback(
    (_draftValues: SetupFormValues, stepNum: number) => {
      navigateToStep(stepNum);
    },
    [navigateToStep]
  );

  if (isDraftLoading || meta.isLoading) {
    return (
      <div className="min-h-screen w-full bg-background flex flex-col items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <span className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-muted-foreground font-medium">Loading store setup parameters...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex flex-col py-6 px-4 sm:px-6 lg:px-8 font-sans gap-5">
      {/* 1. Stepper Progress Bar */}
      <div className="w-full max-w-7xl mx-auto shrink-0 space-y-3">
        <StepStepper
          currentStep={currentStep}
          onSelectStep={navigateToStep}
          setupSteps={meta.dbSetupSteps}
        />

        {/* 2. Crash Resume Notification Banner */}
        {activeDraft && currentStep !== "gateway" && currentStep !== "backup" && (
          <SetupResumeBanner
            draft={activeDraft}
            onResume={handleResumeDraft}
            onDiscard={handleDiscardDraft}
          />
        )}
      </div>

      {/* 3. Main Full-Height Workspace (No Inner Scrollbar) */}
      <main className="w-full max-w-7xl mx-auto flex-1 flex flex-col">
        {currentStep === "gateway" ? (
          <div className="flex-1 flex items-center justify-center p-4">
            <SetupGateway onSelectChoice={(choice) => navigateToStep(choice === "fresh" ? 1 : "backup")} />
          </div>
        ) : currentStep === "backup" ? (
          <div className="max-w-3xl mx-auto w-full rounded-md border border-border bg-card p-6 sm:p-8 shadow-xs">
            <StepBackupImport />
          </div>
        ) : (
          <Formik
            enableReinitialize
            initialValues={formInitialValues}
            validationSchema={createValidationSchema("PK")}
            onSubmit={(values, { setSubmitting }) => handleSubmit(values, setSubmitting)}
          >
            {({ values, setFieldValue, isSubmitting, setSubmitting }) => {
              triggerAutoSave(values);

              const isReceiptStep = currentStep === 3;

              return (
                <div
                  className={
                    isReceiptStep
                      ? "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full"
                      : "w-full max-w-4xl mx-auto flex flex-col"
                  }
                >
                  {/* Left (or Full-Width) Form Card */}
                  <div
                    className={
                      isReceiptStep
                        ? "lg:col-span-7 flex flex-col rounded-md border border-border bg-card p-6 sm:p-8 shadow-xs"
                        : "w-full flex flex-col rounded-md border border-border bg-card p-6 sm:p-8 shadow-xs"
                    }
                  >
                    <div className="pb-4 border-b border-border/60 mb-6">
                      <SetupHeader currentStep={currentStep} setupSteps={meta.dbSetupSteps} />
                    </div>

                    {/* Full-Height Form Viewport (No Inner Scrollbar) */}
                    <Form id="setup-form" className="space-y-6">
                      {currentStep === 1 && <StepStoreProfile values={values} setFieldValue={setFieldValue} {...meta} />}
                      {currentStep === 2 && <StepStockLocations values={values} setFieldValue={setFieldValue} {...meta} />}
                      {currentStep === 3 && <StepPosBillingReceipt values={values} setFieldValue={setFieldValue} {...meta} />}
                      {currentStep === 4 && <StepKeyboardShortcuts values={values} setFieldValue={setFieldValue} {...meta} />}
                      {currentStep === 5 && <StepSecurityBackup values={values} setFieldValue={setFieldValue} {...meta} />}
                    </Form>

                    {/* Bottom Navigation Controls */}
                    <div className="pt-6 border-t border-border/60 mt-6">
                      <SetupNavigation
                        currentStep={currentStep}
                        totalSteps={TOTAL_STEPS}
                        onPrev={handlePrev}
                        onNext={() => handleNext(values)}
                        onSubmit={() => handleSubmit(values, setSubmitting)}
                        isSubmitting={isSubmitting}
                      />
                    </div>
                  </div>

                  {/* Right Column: Live Thermal Receipt Preview for Step 3 */}
                  {isReceiptStep && (
                    <div className="lg:col-span-5 sticky top-6 rounded-md border border-border bg-card p-5 sm:p-6 shadow-xs">
                      <ThermalReceiptPreview values={values} />
                    </div>
                  )}
                </div>
              );
            }}
          </Formik>
        )}
      </main>
    </div>
  );
}
