import * as Yup from "yup";

export const taxRuleValidationSchema = Yup.object({
  name: Yup.string().trim().min(2, "Name too short").max(60, "Name too long").required("Tax rule name is required"),
  rate: Yup.number()
    .typeError("Rate must be numeric")
    .min(0, "Rate cannot be negative")
    .max(100, "Rate cannot exceed 100%")
    .required("Tax rate is required"),
});

export const paymentMethodValidationSchema = Yup.object({
  code: Yup.string().trim().min(2, "Code too short").max(30, "Code too long").required("Code is required"),
  displayName: Yup.string().trim().min(2, "Display name too short").max(50, "Display name too long").required("Display name is required"),
  surchargePercentage: Yup.number().typeError("Must be numeric").min(0).max(100),
  minTransactionAmount: Yup.number().typeError("Must be numeric").min(0),
  displayOrder: Yup.number().typeError("Must be numeric").integer().min(0),
});
