import * as Yup from "yup";

export const restockValidationSchema = Yup.object({
  locationId: Yup.string().required("Select a target store or warehouse"),
  quantity: Yup.number()
    .typeError("Quantity must be a number")
    .integer("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .required("Quantity is required"),
  reason: Yup.string().trim().required("Reason is required"),
  notes: Yup.string().trim().max(300, "Notes too long"),
});

export const transferValidationSchema = Yup.object({
  fromLocationId: Yup.string().required("Select source location"),
  toLocationId: Yup.string()
    .required("Select destination location")
    .notOneOf([Yup.ref("fromLocationId")], "Source and destination must differ"),
  quantity: Yup.number()
    .typeError("Quantity must be a number")
    .integer("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .required("Quantity is required"),
  reason: Yup.string().trim().required("Reason is required"),
});
