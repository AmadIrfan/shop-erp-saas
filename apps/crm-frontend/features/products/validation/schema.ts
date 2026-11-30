import * as Yup from "yup";

export const productValidationSchema = Yup.object().shape({
  name: Yup.string().trim().required("Product title is required"),
  sku: Yup.string().trim().required("SKU identifier is required"),
  barcode: Yup.string().trim(),
  brand: Yup.string().trim(),
  categoryId: Yup.string().trim(),
  subcategoryId: Yup.string().trim(),
  primaryUnitId: Yup.string().trim().required("Unit of measure is required"),
  price: Yup.string()
    .matches(/^\d+(\.\d{1,2})?$/, "Invalid retail price format")
    .required("Retail price is required"),
  costPrice: Yup.string()
    .matches(/^\d*(\.\d{1,2})?$/, "Invalid cost price format")
    .nullable(),
  minStockThreshold: Yup.number()
    .min(0, "Threshold cannot be negative")
    .required("Threshold is required"),
  updateReason: Yup.string().trim().required("Reason for update / audit trail is required"),
  // Dimensions
  dimensionLength: Yup.string().trim(),
  dimensionWidth: Yup.string().trim(),
  dimensionThickness: Yup.string().trim(),
  dimensionUnit: Yup.string().trim(),
  dimensionLabel: Yup.string().trim(),
  densityOrGrade: Yup.string().trim(),
  colorOrFinish: Yup.string().trim(),
});

export const stockTransferValidationSchema = Yup.object().shape({
  productId: Yup.string().required("Product is required"),
  fromLocationId: Yup.string().required("Source godown / counter is required"),
  toLocationId: Yup.string()
    .required("Destination godown is required")
    .notOneOf([Yup.ref("fromLocationId")], "Destination cannot be same as source"),
  quantity: Yup.number()
    .positive("Quantity must be greater than 0")
    .required("Quantity is required"),
  reason: Yup.string().trim().required("Transfer reason is required for audit trail"),
});

export const createUnitValidationSchema = Yup.object().shape({
  name: Yup.string().trim().required("Unit name is required"),
  code: Yup.string().trim().required("Unit code is required"),
  symbol: Yup.string().trim().required("Display symbol is required"),
  category: Yup.string().trim().required("Category is required"),
  allowDecimal: Yup.boolean(),
});

export const categoryValidationSchema = Yup.object().shape({
  name: Yup.string().trim().required("Category name is required"),
  slug: Yup.string()
    .trim()
    .matches(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and dashes")
    .required("Slug is required"),
  icon: Yup.string().trim().required("Icon is required"),
  description: Yup.string().trim(),
  parentId: Yup.string().trim(),
});

