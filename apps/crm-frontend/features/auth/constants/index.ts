import type {
  LoginComponentState,
  ForgotPasswordComponentState,
  LoginIdentifierValues,
  LoginPasswordValues,
  ForgotPasswordValues,
  ResetPasswordWithPinValues,
} from "../types";

export const INITIAL_LOGIN_STATE: LoginComponentState = {
  step: "identifier",
  mode: "password",
  identifier: "",
  isSubmitting: false,
  showHelp: false,
  showPassword: false,
};

export const INITIAL_FORGOT_PASSWORD_STATE: ForgotPasswordComponentState = {
  step: "identifier",
  identifier: "",
  isSubmitting: false,
  successMessage: "",
};

export const INITIAL_IDENTIFIER_VALUES: LoginIdentifierValues = {
  identifier: "",
};

export const INITIAL_PASSWORD_VALUES: LoginPasswordValues = {
  identifier: "",
  password: "",
  rememberMe: false,
};

export const INITIAL_FORGOT_PASSWORD_VALUES: ForgotPasswordValues = {
  identifier: "",
};

export const INITIAL_RESET_PASSWORD_WITH_PIN_VALUES: ResetPasswordWithPinValues = {
  identifier: "",
  pinCode: "",
  newPassword: "",
  confirmPassword: "",
};

export const AUTH_LABELS = {
  SIGN_IN_TITLE: "Sign in",
  PASSWORD_ASSISTANCE_TITLE: "Password assistance",
  RESET_PASSWORD_TITLE: "Reset Master Password",
  IDENTIFIER_LABEL: "Email or mobile phone number",
  PASSWORD_LABEL: "Password",
  PIN_LABEL: "4-Digit Master PIN",
  NEW_PASSWORD_LABEL: "New Master Password",
  CONFIRM_PASSWORD_LABEL: "Re-enter New Password",
  CONTINUE_BTN: "Continue",
  SIGN_IN_BTN: "Sign in",
  RESET_PASSWORD_BTN: "Save New Password & Sign In",
  NEW_STORE_PROMPT: "New store or first-time installation?",
  SETUP_STORE_BTN: "Launch Store Setup Wizard",
  CONDITIONS_NOTICE: "By continuing, you agree to Shop POS Conditions of Use and Privacy Notice.",
  NEED_HELP: "Need help?",
  FORGOT_PASSWORD: "Forgot your password?",
  OTHER_ISSUES: "Other issues with Sign-In",
  REMEMBER_ME: "Keep me signed in",
  REMEMBER_DETAILS: "Details",
  CHANGE_LINK: "Change",
  PASSWORD_ASSISTANCE_DESC:
    "Enter the email address or mobile phone number associated with your Shop POS account.",
  PIN_ASSISTANCE_DESC:
    "Enter your 4-digit Master Owner PIN configured during store setup to set a new password.",
  PASSWORD_ASSISTANCE_NOTE:
    "Offline retail recovery: The Master PIN allows immediate offline owner access without requiring internet or email service.",
  PASSWORD_ASSISTANCE_SUCCESS:
    "Your master password has been successfully updated. You can now sign in with your new credentials.",
  FOOTER_CONDITIONS: "Conditions of Use",
  FOOTER_PRIVACY: "Privacy Notice",
  FOOTER_HELP: "Help",
  COPYRIGHT: "© 2026 Shop POS Retail, Tariq Hardware Store (THS). All rights reserved.",
  FOOTER_COPYRIGHT: "© 2026 Shop POS Retail, Tariq Hardware Store (THS). All rights reserved.",
};
