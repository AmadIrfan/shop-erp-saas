import * as Yup from "yup";

export const loginIdentifierSchema = Yup.object().shape({
  identifier: Yup.string()
    .trim()
    .required("Enter your email or mobile phone number")
    .test(
      "email-or-phone",
      "Enter a valid email address or phone number",
      (val) => {
        if (!val) return false;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
        return emailRegex.test(val) || phoneRegex.test(val);
      }
    ),
});

export const loginPasswordSchema = Yup.object().shape({
  password: Yup.string()
    .required("Enter your password")
    .min(6, "Password must be at least 6 characters"),
});

export const forgotPasswordSchema = Yup.object().shape({
  identifier: Yup.string()
    .trim()
    .required("Enter your email or mobile phone number")
    .test(
      "email-or-phone",
      "Enter a valid email address or phone number",
      (val) => {
        if (!val) return false;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
        return emailRegex.test(val) || phoneRegex.test(val);
      }
    ),
});

export const resetPasswordWithPinSchema = Yup.object().shape({
  pinCode: Yup.string()
    .trim()
    .required("4-digit Master Owner PIN is required")
    .matches(/^\d{4}$/, "PIN must be exactly 4 digits"),
  newPassword: Yup.string()
    .required("New password is required")
    .min(6, "Password must be at least 6 characters"),
  confirmPassword: Yup.string()
    .required("Please confirm your new password")
    .oneOf([Yup.ref("newPassword")], "Passwords must match"),
});
