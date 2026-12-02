import {
  AUTH_MESSAGES,
  RESET_LINK_EXPIRY_MINUTES,
} from "@/constants/auth";
import type {
  ChangePasswordPayload,
  ForgotPasswordPayload,
  ForgotPasswordResult,
  ResetPasswordPayload,
  ResetPasswordResult,
} from "@/types/auth";
import { evaluatePasswordStrength } from "@/utils/validation";
import type { DemoUserRecord } from "./users";

export const DEMO_VALID_RESET_TOKEN = "demo-reset-valid";
export const DEMO_EXPIRED_RESET_TOKEN = "demo-reset-expired";

export function createDemoForgotPasswordResult(
  payload: ForgotPasswordPayload
): ForgotPasswordResult {
  return {
    email: payload.email.trim(),
    expiresInMinutes: RESET_LINK_EXPIRY_MINUTES,
    message: "Reset link sent. Check your spam folder too.",
  };
}

export function evaluateDemoResetPassword(
  users: DemoUserRecord[],
  payload: ResetPasswordPayload,
  targetEmail?: string
):
  | { ok: true; result: ResetPasswordResult }
  | {
      ok: false;
      code: "EXPIRED_TOKEN" | "VALIDATION_ERROR";
      message: string;
      fieldErrors?: Record<string, string>;
    } {
  if (payload.token === DEMO_EXPIRED_RESET_TOKEN) {
    return {
      ok: false,
      code: "EXPIRED_TOKEN",
      message:
        "This reset link has expired. Please request a new password reset link.",
    };
  }

  const strength = evaluatePasswordStrength(payload.newPassword);
  if (!strength.isAcceptable) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: AUTH_MESSAGES.WEAK_PASSWORD,
      fieldErrors: { newPassword: AUTH_MESSAGES.WEAK_PASSWORD },
    };
  }

  if (payload.newPassword !== payload.confirmPassword) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: AUTH_MESSAGES.PASSWORDS_MISMATCH,
      fieldErrors: { confirmPassword: AUTH_MESSAGES.PASSWORDS_MISMATCH },
    };
  }

  if (targetEmail) {
    const user = users.find(
      (u) => u.email.toLowerCase() === targetEmail.trim().toLowerCase()
    );
    if (user) {
      user.demoAccessKey = payload.newPassword;
    }
  }

  return {
    ok: true,
    result: {
      message: AUTH_MESSAGES.PASSWORD_RESET_READY,
    },
  };
}

export function evaluateDemoChangePassword(
  users: DemoUserRecord[],
  userId: string,
  payload: ChangePasswordPayload
):
  | { ok: true; message: string }
  | {
      ok: false;
      code: "INCORRECT_PASSWORD" | "VALIDATION_ERROR";
      message: string;
      fieldErrors?: Record<string, string>;
    } {
  const user = users.find((u) => u.id === userId);
  if (!user || user.demoAccessKey !== payload.currentPassword) {
    return {
      ok: false,
      code: "INCORRECT_PASSWORD",
      message: "Current password is incorrect. Please try again.",
      fieldErrors: {
        currentPassword: "Current password is incorrect.",
      },
    };
  }

  const strength = evaluatePasswordStrength(payload.newPassword);
  if (!strength.isAcceptable) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: AUTH_MESSAGES.WEAK_PASSWORD,
      fieldErrors: { newPassword: AUTH_MESSAGES.WEAK_PASSWORD },
    };
  }

  if (payload.newPassword !== payload.confirmPassword) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: AUTH_MESSAGES.PASSWORDS_MISMATCH,
      fieldErrors: { confirmPassword: AUTH_MESSAGES.PASSWORDS_MISMATCH },
    };
  }

  user.demoAccessKey = payload.newPassword;

  return {
    ok: true,
    message: AUTH_MESSAGES.PASSWORD_UPDATED,
  };
}
