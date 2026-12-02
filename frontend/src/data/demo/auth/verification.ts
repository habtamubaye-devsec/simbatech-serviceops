import { AUTH_MESSAGES, RESEND_COOLDOWN_SECONDS } from "@/constants/auth";
import type {
  ResendVerificationResult,
  VerifyEmailPayload,
  VerifyEmailResult,
} from "@/types/auth";
import type { DemoUserRecord } from "./users";

export const DEMO_VALID_VERIFICATION_CODE = "482910";
export const DEMO_EXPIRED_VERIFICATION_CODE = "000000";

export function evaluateDemoVerification(
  users: DemoUserRecord[],
  payload: VerifyEmailPayload
):
  | { ok: true; result: VerifyEmailResult }
  | {
      ok: false;
      code: "INVALID_CODE" | "EXPIRED_CODE";
      message: string;
    } {
  const code = payload.code.trim();

  if (code === DEMO_EXPIRED_VERIFICATION_CODE) {
    return {
      ok: false,
      code: "EXPIRED_CODE",
      message: AUTH_MESSAGES.EXPIRED_VERIFICATION_CODE,
    };
  }

  if (code !== DEMO_VALID_VERIFICATION_CODE) {
    return {
      ok: false,
      code: "INVALID_CODE",
      message: AUTH_MESSAGES.INVALID_VERIFICATION_CODE,
    };
  }

  const normalizedEmail = payload.email.trim().toLowerCase();
  const target = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (target) {
    target.verified = true;
  }

  return {
    ok: true,
    result: {
      email: payload.email,
      verified: true,
      message: AUTH_MESSAGES.VERIFICATION_SUCCESS,
    },
  };
}

export function createDemoResendVerification(
  email: string
): ResendVerificationResult {
  return {
    email,
    cooldownSeconds: RESEND_COOLDOWN_SECONDS,
    message: AUTH_MESSAGES.VERIFICATION_SENT,
  };
}
