import { z } from "zod";
import type { SetupFormValues } from "../types";



// Step 1: Store & Regional Identity
export const step1Schema = z
  .object({
    storeName: z.string().trim().min(2, "Store / Shop Name must be at least 2 characters"),
    appName: z.string().trim().min(2, "App Display Name is required"),
    countryCode: z.string().trim().min(1, "Operating Country is required"),
    industryType: z.string().trim().min(1, "Business Vertical selection is required"),
    customIndustryName: z.string().optional(),
    phone: z.string().trim().min(5, "Shop Contact / Phone number is required"),
    currencyCode: z.string().trim().min(1, "Operating Currency is required"),
  })
  .refine(
    (data) => {
      if (data.industryType === "CUSTOM") {
        return !!data.customIndustryName && data.customIndustryName.trim().length >= 2;
      }
      return true;
    },
    {
      message: "Custom Business Vertical name must be at least 2 characters",
      path: ["customIndustryName"],
    }
  );

// Step 2: Shop & Godowns (Inventory Warehouses: Main shop + min 1 godown)
export const step2Schema = z.object({
  stockLocations: z
    .array(
      z.object({
        code: z.string().trim().min(1, "Location code is required"),
        name: z.string().trim().min(1, "Location name is required"),
        type: z.string().optional(),
        isDefault: z.boolean(),
        description: z.string().optional(),
      })
    )
    .min(2, "Setup requires the Main Shop counter plus at least one Godown")
    .refine(
      (locs) => locs.filter((l) => l.isDefault).length === 1,
      "Exactly one location must be designated as the default sales counter"
    ),
});

// Step 3: POS Terminal, Payment Tenders & Receipt
export const step3Schema = z.object({
  registerCode: z.string().trim().min(1, "Register / Terminal Code is required"),
  registerName: z.string().trim().min(1, "Register Counter Name is required"),
  enabledPaymentMethodCodes: z
    .array(z.string())
    .min(1, "At least one active payment tender must be enabled from the database"),
  taxName: z.string().trim().min(1, "Tax Authority / Name is required"),
  taxRate: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, "Tax Rate must be a valid percentage (e.g. 18.00)"),
});

// Step 4: Cashier Keyboard Hotkeys (Shortcuts)
export const step4Schema = z.object({
  keyboardShortcuts: z
    .array(
      z.object({
        actionCode: z.string(),
        actionName: z.string(),
        keyCombination: z.string().trim().min(1, "Key combination is required"),
        category: z.string().optional(),
        isEnabled: z.boolean(),
      })
    )
    .optional(),
});

// Step 5: Master Security & Local Backup
export const step5Schema = z.object({
  ownerName: z.string().trim().min(2, "Master Admin Name is required"),
  ownerEmail: z.string().trim().email("Please provide a valid Admin Email address"),
  ownerPassword: z.string().min(6, "Master Login Password must be at least 6 characters"),
  ownerPin: z.string().trim().regex(/^\d{4,6}$/, "Cashier PIN must be 4 to 6 numeric digits"),
  backupDestination: z.string().trim().min(1, "Backup destination is required"),
  destinationPath: z.string().trim().min(1, "Backup storage folder path is required"),
  backupFrequency: z.string().trim().min(1, "Backup frequency is required"),
});

export interface StepValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validates only the required fields of the current active onboarding step (1 to 5).
 */
export function validateStepValues(
  step: number,
  values: SetupFormValues
): StepValidationResult {
  try {
    switch (step) {
      case 1:
        step1Schema.parse(values);
        break;
      case 2:
        step2Schema.parse(values);
        break;
      case 3:
        step3Schema.parse(values);
        break;
      case 4:
        step4Schema.parse(values);
        break;
      case 5:
        step5Schema.parse(values);
        break;
      default:
        break;
    }
    return { isValid: true };
  } catch (err) {
    if (err instanceof z.ZodError) {
      const firstIssue = err.issues[0];
      return {
        isValid: false,
        error: firstIssue ? firstIssue.message : "Please fill in all required fields to continue",
      };
    }
    return {
      isValid: false,
      error: "Validation check failed. Please verify required fields.",
    };
  }
}

