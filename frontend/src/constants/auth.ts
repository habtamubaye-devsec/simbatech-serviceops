export const AUTH_ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  VERIFY_EMAIL: "/verify-email",
  ACCESS_DENIED: "/access-denied",
  PROFILE: "/profile",
  CHANGE_PASSWORD: "/change-password",
} as const;

export const DEMO_MODE =
  process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api/v1";

export const RESEND_COOLDOWN_SECONDS = 60;
export const RESET_LINK_EXPIRY_MINUTES = 30;
export const PASSWORD_MIN_LENGTH = 12;

export const AUTH_STORAGE_KEY = "simbatech.serviceops.auth_session";
export const AUTH_PENDING_EMAIL_KEY = "simbatech.serviceops.pending_email";

export const AUTH_MESSAGES = {
  INVALID_EMAIL: "Enter a valid email address.",
  REQUIRED_PASSWORD: "Enter your password.",
  REQUIRED_CURRENT_PASSWORD: "Enter your current password.",
  REQUIRED_FULL_NAME: "Enter your full name.",
  INVALID_PHONE: "Enter a valid phone number.",
  PASSWORDS_MISMATCH: "Passwords don't match. Please try again.",
  WEAK_PASSWORD: "Password must meet all security requirements.",
  INVALID_CREDENTIALS: "Email or password is incorrect. Please try again.",
  GENERIC_ERROR: "Something went wrong. Please try again.",
  PROFILE_SAVE_ERROR: "We couldn't save your changes. Please try again.",
  PROFILE_SAVED: "Your profile changes have been saved.",
  PASSWORD_UPDATED: "Password updated. Use it the next time you sign in.",
  PASSWORD_RESET_READY: "Your new password is ready.",
  VERIFICATION_SENT: "A new verification email has been sent.",
  VERIFICATION_SUCCESS: "Email address successfully verified.",
  INVALID_VERIFICATION_CODE:
    "The verification code is incorrect. Please check and try again.",
  EXPIRED_VERIFICATION_CODE:
    "This verification code has expired. Request a new email below.",
  SESSION_EXPIRED: "Your session has expired. Please sign in again.",
} as const;
