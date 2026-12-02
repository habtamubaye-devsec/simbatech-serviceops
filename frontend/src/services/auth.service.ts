import { API_BASE_URL, AUTH_MESSAGES, DEMO_MODE } from "@/constants/auth";
import {
  createDemoLoginStore,
  evaluateDemoLogin,
  simulateDemoDelay,
} from "@/data/demo/auth/login";
import {
  createDemoForgotPasswordResult,
  evaluateDemoChangePassword,
  evaluateDemoResetPassword,
} from "@/data/demo/auth/password";
import { evaluateDemoProfileUpdate } from "@/data/demo/auth/profile";
import { stripDemoSecrets, type DemoUserRecord } from "@/data/demo/auth/users";
import {
  createDemoResendVerification,
  evaluateDemoVerification,
} from "@/data/demo/auth/verification";
import type {
  AuthServiceErrorShape,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  ForgotPasswordResult,
  LoginPayload,
  LoginResult,
  ResendVerificationResult,
  ResetPasswordPayload,
  ResetPasswordResult,
  UpdateProfilePayload,
  UserProfile,
  VerifyEmailPayload,
  VerifyEmailResult,
} from "@/types/auth";

export class AuthServiceError extends Error {
  readonly code: AuthServiceErrorShape["code"];
  readonly fieldErrors?: Record<string, string>;

  constructor(shape: AuthServiceErrorShape) {
    super(shape.message);
    this.name = "AuthServiceError";
    this.code = shape.code;
    this.fieldErrors = shape.fieldErrors;
  }
}

export interface AuthService {
  login(payload: LoginPayload): Promise<LoginResult>;
  logout(): Promise<void>;
  requestPasswordReset(
    payload: ForgotPasswordPayload
  ): Promise<ForgotPasswordResult>;
  resetPassword(
    payload: ResetPasswordPayload,
    targetEmail?: string
  ): Promise<ResetPasswordResult>;
  verifyEmail(payload: VerifyEmailPayload): Promise<VerifyEmailResult>;
  resendVerificationEmail(email: string): Promise<ResendVerificationResult>;
  getProfile(userId: string): Promise<UserProfile>;
  updateProfile(
    userId: string,
    payload: UpdateProfilePayload
  ): Promise<{ user: UserProfile; message: string }>;
  changePassword(
    userId: string,
    payload: ChangePasswordPayload
  ): Promise<{ message: string }>;
}

class DemoAuthService implements AuthService {
  private users: DemoUserRecord[] = createDemoLoginStore();

  async login(payload: LoginPayload): Promise<LoginResult> {
    await simulateDemoDelay(650);
    const outcome = evaluateDemoLogin(this.users, payload);
    if (!outcome.ok) {
      throw new AuthServiceError({
        code: outcome.code,
        message: outcome.message,
      });
    }
    return outcome.result;
  }

  async logout(): Promise<void> {
    await simulateDemoDelay(180);
  }

  async requestPasswordReset(
    payload: ForgotPasswordPayload
  ): Promise<ForgotPasswordResult> {
    await simulateDemoDelay(550);
    if (payload.email.trim().toLowerCase() === "server.error@simbatech.com") {
      throw new AuthServiceError({
        code: "SERVER_ERROR",
        message: AUTH_MESSAGES.GENERIC_ERROR,
      });
    }
    return createDemoForgotPasswordResult(payload);
  }

  async resetPassword(
    payload: ResetPasswordPayload,
    targetEmail?: string
  ): Promise<ResetPasswordResult> {
    await simulateDemoDelay(600);
    const outcome = evaluateDemoResetPassword(this.users, payload, targetEmail);
    if (!outcome.ok) {
      throw new AuthServiceError({
        code: outcome.code,
        message: outcome.message,
        fieldErrors: outcome.fieldErrors,
      });
    }
    return outcome.result;
  }

  async verifyEmail(payload: VerifyEmailPayload): Promise<VerifyEmailResult> {
    await simulateDemoDelay(550);
    const outcome = evaluateDemoVerification(this.users, payload);
    if (!outcome.ok) {
      throw new AuthServiceError({
        code: outcome.code,
        message: outcome.message,
      });
    }
    return outcome.result;
  }

  async resendVerificationEmail(
    email: string
  ): Promise<ResendVerificationResult> {
    await simulateDemoDelay(500);
    return createDemoResendVerification(email);
  }

  async getProfile(userId: string): Promise<UserProfile> {
    await simulateDemoDelay(250);
    const found = this.users.find((u) => u.id === userId) ?? this.users[0];
    return stripDemoSecrets(found);
  }

  async updateProfile(
    userId: string,
    payload: UpdateProfilePayload
  ): Promise<{ user: UserProfile; message: string }> {
    await simulateDemoDelay(550);
    const outcome = evaluateDemoProfileUpdate(this.users, userId, payload);
    if (!outcome.ok) {
      throw new AuthServiceError({
        code: outcome.code,
        message: outcome.message,
        fieldErrors: outcome.fieldErrors,
      });
    }
    return { user: outcome.user, message: outcome.message };
  }

  async changePassword(
    userId: string,
    payload: ChangePasswordPayload
  ): Promise<{ message: string }> {
    await simulateDemoDelay(600);
    const outcome = evaluateDemoChangePassword(this.users, userId, payload);
    if (!outcome.ok) {
      throw new AuthServiceError({
        code: outcome.code,
        message: outcome.message,
        fieldErrors: outcome.fieldErrors,
      });
    }
    return { message: outcome.message };
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new AuthServiceError({
      code:
        response.status === 401
          ? "INVALID_CREDENTIALS"
          : response.status === 403
            ? "UNAUTHORIZED"
            : "SERVER_ERROR",
      message:
        (data && typeof data.message === "string" && data.message) ||
        AUTH_MESSAGES.GENERIC_ERROR,
      fieldErrors: data?.fieldErrors,
    });
  }

  return data as T;
}

class ApiAuthService implements AuthService {
  login(payload: LoginPayload): Promise<LoginResult> {
    return apiRequest<LoginResult>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  logout(): Promise<void> {
    return apiRequest<void>("/auth/logout", { method: "POST" });
  }

  requestPasswordReset(
    payload: ForgotPasswordPayload
  ): Promise<ForgotPasswordResult> {
    return apiRequest<ForgotPasswordResult>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  resetPassword(payload: ResetPasswordPayload): Promise<ResetPasswordResult> {
    return apiRequest<ResetPasswordResult>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  verifyEmail(payload: VerifyEmailPayload): Promise<VerifyEmailResult> {
    return apiRequest<VerifyEmailResult>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  resendVerificationEmail(email: string): Promise<ResendVerificationResult> {
    return apiRequest<ResendVerificationResult>("/auth/resend-verification", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  getProfile(): Promise<UserProfile> {
    return apiRequest<UserProfile>("/auth/profile", { method: "GET" });
  }

  updateProfile(
    _userId: string,
    payload: UpdateProfilePayload
  ): Promise<{ user: UserProfile; message: string }> {
    return apiRequest<{ user: UserProfile; message: string }>("/auth/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  }

  changePassword(
    _userId: string,
    payload: ChangePasswordPayload
  ): Promise<{ message: string }> {
    return apiRequest<{ message: string }>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
}

export const authService: AuthService = DEMO_MODE
  ? new DemoAuthService()
  : new ApiAuthService();
