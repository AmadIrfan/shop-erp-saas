import * as Yup from "yup";
import validator from "validator";
import { isValidPhoneNumber, type CountryCode } from "libphonenumber-js";

export const createValidationSchema = (currentCountry: string) =>
  Yup.object().shape({
    storeName: Yup.string()
      .required("Store Name is required")
      .min(2, "Store Name must be at least 2 characters"),
    appName: Yup.string()
      .required("App Title is required")
      .min(2, "App Title must be at least 2 characters"),
    branchCode: Yup.string().required("Branch identifier is required"),
    industryType: Yup.string().required("Please select an industry vertical"),
    customIndustryName: Yup.string().when("industryType", {
      is: "CUSTOM",
      then: (schema) => schema.required("Custom industry name is required").min(2, "Must be at least 2 characters"),
      otherwise: (schema) => schema.notRequired(),
    }),
    countryCode: Yup.string().required("Country selection is required"),

    // Email validation using validator package
    email: Yup.string()
      .test("is-valid-email", "Please provide a valid email format", (val) => {
        if (!val) return true;
        return validator.isEmail(val);
      }),

    // Phone validation using libphonenumber-js
    phone: Yup.string().test("is-valid-phone", "Invalid phone number for the selected country", (val) => {
      if (!val) return true;
      try {
        return isValidPhoneNumber(val, (currentCountry || "US") as CountryCode);
      } catch {
        return false;
      }
    }),

    // Currency code validation using validator ISO 4217
    currencyCode: Yup.string()
      .required("Currency code is required")
      .test("is-iso-currency", "Must be a valid 3-letter currency code (e.g. USD, EUR, PKR)", (val) => {
        if (!val) return false;
        return validator.isISO4217(val.toUpperCase());
      }),

    currencySymbol: Yup.string().required("Currency symbol is required"),
    symbolPlacement: Yup.string().oneOf(["PREFIX", "SUFFIX"]),
    decimalPlaces: Yup.number().min(0).max(4),
    taxName: Yup.string(),
    taxRate: Yup.string().matches(/^\d+(\.\d{1,2})?$/, "Valid percentage required (e.g. 8.5)"),

    // Owner credentials
    ownerName: Yup.string().required("Owner full name is required"),
    ownerEmail: Yup.string()
      .required("Owner email is required")
      .test("is-valid-owner-email", "Invalid email address", (val) => {
        if (!val) return false;
        return validator.isEmail(val);
      }),
    ownerPassword: Yup.string()
      .required("Master login password is required")
      .min(6, "Password must be at least 6 characters"),
    ownerPin: Yup.string().matches(/^\d{4,6}$/, "Security PIN must be 4 to 6 numeric digits"),
    registerCode: Yup.string().required("Register code is required"),
    registerName: Yup.string().required("Register name is required"),
  });
