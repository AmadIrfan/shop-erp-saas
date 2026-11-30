export type AuthStep = "identifier" | "password";
export type LoginMode = "password" | "pin";
export type ForgotPasswordStep = "identifier" | "reset" | "success";

export interface LoginIdentifierValues {
  identifier: string;
}

export interface LoginPasswordValues {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginPinValues {
  identifier: string;
  pinCode: string;
}

export interface ForgotPasswordValues {
  identifier: string;
}

export interface ResetPasswordWithPinValues {
  identifier: string;
  pinCode: string;
  newPassword: string;
  confirmPassword: string;
}

export interface LoginComponentState {
  step: AuthStep;
  mode: LoginMode;
  identifier: string;
  isSubmitting: boolean;
  showHelp: boolean;
  showPassword: boolean;
}

export interface ForgotPasswordComponentState {
  step: ForgotPasswordStep;
  identifier: string;
  isSubmitting: boolean;
  successMessage?: string;
}

export interface AuthUserSession {
  id: string;
  name: string;
  email: string;
  role: string;
  storeName?: string;
}
