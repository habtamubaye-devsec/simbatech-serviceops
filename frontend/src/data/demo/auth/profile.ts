import { AUTH_MESSAGES } from "@/constants/auth";
import type { UpdateProfilePayload, UserProfile } from "@/types/auth";
import { getInitials, validateEmail, validatePhoneNumber, validateRequired } from "@/utils/validation";
import { stripDemoSecrets, type DemoUserRecord } from "./users";

export function evaluateDemoProfileUpdate(
  users: DemoUserRecord[],
  userId: string,
  payload: UpdateProfilePayload
):
  | { ok: true; user: UserProfile; message: string }
  | {
      ok: false;
      code: "VALIDATION_ERROR" | "SERVER_ERROR";
      message: string;
      fieldErrors?: Record<string, string>;
    } {
  const fieldErrors: Record<string, string> = {};

  const nameErr = validateRequired(
    payload.fullName,
    AUTH_MESSAGES.REQUIRED_FULL_NAME
  );
  if (nameErr) fieldErrors.fullName = nameErr;

  const emailErr = validateEmail(payload.email);
  if (emailErr) fieldErrors.email = emailErr;

  const phoneErr = validatePhoneNumber(payload.phoneNumber);
  if (phoneErr) fieldErrors.phoneNumber = phoneErr;

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: AUTH_MESSAGES.PROFILE_SAVE_ERROR,
      fieldErrors,
    };
  }

  // Deterministic demo trigger for testing the profile error alert state
  if (payload.fullName.trim().toLowerCase() === "error test") {
    return {
      ok: false,
      code: "SERVER_ERROR",
      message: AUTH_MESSAGES.PROFILE_SAVE_ERROR,
    };
  }

  const user = users.find((u) => u.id === userId);
  if (!user) {
    return {
      ok: false,
      code: "SERVER_ERROR",
      message: AUTH_MESSAGES.PROFILE_SAVE_ERROR,
    };
  }

  user.fullName = payload.fullName.trim();
  user.email = payload.email.trim();
  user.phoneNumber = payload.phoneNumber.trim();
  user.avatarInitials = getInitials(user.fullName);

  return {
    ok: true,
    user: stripDemoSecrets(user),
    message: AUTH_MESSAGES.PROFILE_SAVED,
  };
}
