import { PASSWORD_MIN_LENGTH, AUTH_MESSAGES } from "@/constants/auth";
import type { PasswordEvaluation, PasswordStrengthLevel } from "@/types/auth";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+\d][\d\s().-]{6,20}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function validateEmail(email: string): string | undefined {
  if (!email.trim() || !isValidEmail(email)) {
    return AUTH_MESSAGES.INVALID_EMAIL;
  }
  return undefined;
}

export function validateRequired(
  value: string,
  errorMessage: string
): string | undefined {
  if (!value.trim()) {
    return errorMessage;
  }
  return undefined;
}

export function validatePhoneNumber(phone: string): string | undefined {
  const trimmed = phone.trim();
  if (!trimmed) {
    return AUTH_MESSAGES.INVALID_PHONE;
  }
  if (!PHONE_REGEX.test(trimmed)) {
    return AUTH_MESSAGES.INVALID_PHONE;
  }
  return undefined;
}

export function evaluatePasswordStrength(
  password: string
): PasswordEvaluation {
  const minLength = password.length >= PASSWORD_MIN_LENGTH;
  const upperAndLower =
    /[A-Z]/.test(password) && /[a-z]/.test(password);
  const numberAndSymbol =
    /\d/.test(password) && /[^A-Za-z0-9]/.test(password);

  let score = 0;
  if (password.length >= 6) score += 1;
  if (minLength) score += 1;
  if (upperAndLower) score += 1;
  if (numberAndSymbol) score += 1;

  let level: PasswordStrengthLevel = "weak";
  let label = "Weak";

  if (score === 4 && minLength && upperAndLower && numberAndSymbol) {
    level = "strong";
    label = "Strong";
  } else if (score === 3) {
    level = "good";
    label = "Good";
  } else if (score === 2) {
    level = "fair";
    label = "Fair";
  }

  return {
    minLength,
    upperAndLower,
    numberAndSymbol,
    score,
    level,
    label,
    isAcceptable: minLength && upperAndLower && numberAndSymbol,
  };
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
