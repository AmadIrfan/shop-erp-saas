import * as Yup from "yup";

export const categoryValidationSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(80, "Category name must not exceed 80 characters")
    .required("Category name is required"),
  slug: Yup.string()
    .trim()
    .matches(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens")
    .required("Slug is required"),
  icon: Yup.string().trim().default("category"),
  description: Yup.string().trim().max(300, "Description must not exceed 300 characters"),
  parentId: Yup.string().nullable(),
  colorBadge: Yup.string().default("#4f46e5"),
  searchKeywords: Yup.array().of(Yup.string()),
  defaultTaxRate: Yup.string().nullable(),
  defaultMarkupPercent: Yup.string().nullable(),
  hsCode: Yup.string().nullable(),
  attributeSchema: Yup.array().nullable(),
});

