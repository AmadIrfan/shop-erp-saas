import * as Yup from "yup";

export const customerValidationSchema = Yup.object({
  name: Yup.string().trim().required("Customer name is required"),
  phone: Yup.string().trim().optional(),
  cnic: Yup.string().trim().optional(),
  email: Yup.string().trim().email("Enter a valid email address").optional(),
  tier: Yup.string().oneOf(["Regular", "VIP", "Wholesale"]).required(),
  notes: Yup.string().trim().optional(),
});
