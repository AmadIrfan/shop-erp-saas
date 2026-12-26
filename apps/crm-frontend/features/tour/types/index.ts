export type TourId = "dashboard" | "pos" | "customers" | "fulfillment";

export interface TourStep {
  target: string;
  title: string;
  description: string;
  hotkey?: string;
}

export interface AppTourState {
  isOpen: boolean;
  stepIndex: number;
}
