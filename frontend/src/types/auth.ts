export type AuthStatus =
  | "unauthenticated"
  | "authenticating"
  | "authenticated"
  | "verification_required"
  | "unauthorized"
  | "session_expired";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: string;
  organization: string;
  verified: boolean;
  hasRestrictedAccess?: boolean;
  avatarInitials: string;
}

export interface AuthSession {
  user: UserProfile;
  rememberMe: boolean;
  expiresAt: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginResult {
  status: "authenticated" | "verification_required" | "unauthorized";
  session?: AuthSession;
  email: string;
  message?: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ForgotPasswordResult {
  email: string;
  expiresInMinutes: number;
  message: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordResult {
  message: string;
}

export interface VerifyEmailPayload {
  email: string;
  code: string;
}

export interface VerifyEmailResult {
  email: string;
  verified: boolean;
  message: string;
}

export interface ResendVerificationResult {
  email: string;
  cooldownSeconds: number;
  message: string;
}

export interface UpdateProfilePayload {
  fullName: string;
  email: string;
  phoneNumber: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface AuthServiceErrorShape {
  code:
    | "INVALID_CREDENTIALS"
    | "VALIDATION_ERROR"
    | "VERIFICATION_REQUIRED"
    | "INVALID_CODE"
    | "EXPIRED_CODE"
    | "INVALID_TOKEN"
    | "EXPIRED_TOKEN"
    | "INCORRECT_PASSWORD"
    | "COOLDOWN_ACTIVE"
    | "UNAUTHORIZED"
    | "SESSION_EXPIRED"
    | "SERVER_ERROR";
  message: string;
  fieldErrors?: Record<string, string>;
}

export type PasswordStrengthLevel = "weak" | "fair" | "good" | "strong";

export interface PasswordEvaluation {
  minLength: boolean;
  upperAndLower: boolean;
  numberAndSymbol: boolean;
  score: number; // 0..4 segments
  level: PasswordStrengthLevel;
  label: string;
  isAcceptable: boolean;
}
