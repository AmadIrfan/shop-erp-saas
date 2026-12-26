"use client";

import React from "react";
import { APP_TOURS } from "../constants/tours";
import { fetchCompletedToursAction, markTourCompletedAction } from "../actions";
import type { AppTourState, TourId } from "../types";

export function useAppTour(tourId: TourId) {
  const [state, setState] = React.useState<AppTourState>({ isOpen: false, stepIndex: 0 });
  const steps = APP_TOURS[tourId] || [];

  React.useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      void fetchCompletedToursAction().then((res) => {
        if (!active || !res.success) return;
        if (!res.data.includes(tourId) && steps.length > 0) {
          setState({ isOpen: true, stepIndex: 0 });
        }
      });
    }, 450);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [tourId, steps.length]);

  const startTour = React.useCallback(() => {
    if (steps.length > 0) setState({ isOpen: true, stepIndex: 0 });
  }, [steps.length]);

  const closeAndPersist = React.useCallback(() => {
    setState({ isOpen: false, stepIndex: 0 });
    void markTourCompletedAction(tourId);
  }, [tourId]);

  const nextStep = React.useCallback(() => {
    setState((prev) => {
      if (prev.stepIndex + 1 >= steps.length) {
        void markTourCompletedAction(tourId);
        return { isOpen: false, stepIndex: 0 };
      }
      return { ...prev, stepIndex: prev.stepIndex + 1 };
    });
  }, [steps.length, tourId]);

  const prevStep = React.useCallback(() => {
    setState((prev) => ({ ...prev, stepIndex: Math.max(0, prev.stepIndex - 1) }));
  }, []);

  return {
    isOpen: state.isOpen,
    stepIndex: state.stepIndex,
    steps,
    startTour,
    nextStep,
    prevStep,
    skipTour: closeAndPersist,
  };
}
