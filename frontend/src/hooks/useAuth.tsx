"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  AUTH_MESSAGES,
  AUTH_PENDING_EMAIL_KEY,
  AUTH_STORAGE_KEY,
} from "@/constants/auth";
import { authService, AuthServiceError } from "@/services/auth.service";
import type {
  AuthSession,
  AuthStatus,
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

interface AuthStoreState {
  status: AuthStatus;
  user: UserProfile | null;
  pendingVerificationEmail: string;
  isHydrated: boolean;
  error: string | null;
}

interface AuthContextValue extends AuthStoreState {
  clearError: () => void;
  setPendingVerificationEmail: (email: string) => void;
  login: (payload: LoginPayload) => Promise<LoginResult>;
  logout: () => Promise<void>;
  requestPasswordReset: (
    payload: ForgotPasswordPayload
  ) => Promise<ForgotPasswordResult>;
  resetPassword: (
    payload: ResetPasswordPayload,
    targetEmail?: string
  ) => Promise<ResetPasswordResult>;
  verifyEmail: (payload: VerifyEmailPayload) => Promise<VerifyEmailResult>;
  resendVerificationEmail: (
    email: string
  ) => Promise<ResendVerificationResult>;
  updateProfile: (
    payload: UpdateProfilePayload
  ) => Promise<{ user: UserProfile; message: string }>;
  changePassword: (
    payload: ChangePasswordPayload
  ) => Promise<{ message: string }>;
  simulateSessionExpired: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const SERVER_SNAPSHOT: AuthStoreState = {
  status: "unauthenticated",
  user: null,
  pendingVerificationEmail: "",
  isHydrated: false,
  error: null,
};

function readStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      window.localStorage.getItem(AUTH_STORAGE_KEY) ??
      window.sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.user || !parsed?.expiresAt) return null;
    if (new Date(parsed.expiresAt).getTime() <= Date.now()) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredSession(session: AuthSession | null): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
  if (!session) return;

  const serialized = JSON.stringify(session);
  if (session.rememberMe) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, serialized);
  } else {
    window.sessionStorage.setItem(AUTH_STORAGE_KEY, serialized);
  }
}

let clientSnapshot: AuthStoreState | null = null;
const listeners = new Set<() => void>();

function ensureClientSnapshot(): AuthStoreState {
  if (clientSnapshot) return clientSnapshot;
  const session = readStoredSession();
  const pendingEmail =
    typeof window !== "undefined"
      ? window.sessionStorage.getItem(AUTH_PENDING_EMAIL_KEY) ?? ""
      : "";

  clientSnapshot = {
    status: session
      ? session.user.hasRestrictedAccess
        ? "unauthorized"
        : "authenticated"
      : "unauthenticated",
    user: session?.user ?? null,
    pendingVerificationEmail: pendingEmail,
    isHydrated: true,
    error: null,
  };
  return clientSnapshot;
}

function updateSnapshot(patch: Partial<AuthStoreState>): void {
  const current = ensureClientSnapshot();
  clientSnapshot = { ...current, ...patch };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getClientSnapshot(): AuthStoreState {
  return ensureClientSnapshot();
}

function getServerSnapshot(): AuthStoreState {
  return SERVER_SNAPSHOT;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const clearError = useCallback(() => {
    updateSnapshot({ error: null });
  }, []);

  const setPendingVerificationEmail = useCallback((email: string) => {
    if (typeof window !== "undefined") {
      if (email) {
        window.sessionStorage.setItem(AUTH_PENDING_EMAIL_KEY, email);
      } else {
        window.sessionStorage.removeItem(AUTH_PENDING_EMAIL_KEY);
      }
    }
    updateSnapshot({ pendingVerificationEmail: email });
  }, []);

  const login = useCallback(
    async (payload: LoginPayload): Promise<LoginResult> => {
      updateSnapshot({ error: null, status: "authenticating" });
      try {
        const result = await authService.login(payload);
        if (result.status === "verification_required") {
          writeStoredSession(null);
          setPendingVerificationEmail(result.email);
          updateSnapshot({
            user: null,
            status: "verification_required",
          });
          return result;
        }

        if (result.status === "unauthorized" && result.session) {
          writeStoredSession(result.session);
          updateSnapshot({
            user: result.session.user,
            status: "unauthorized",
          });
          return result;
        }

        if (result.session) {
          writeStoredSession(result.session);
          setPendingVerificationEmail("");
          updateSnapshot({
            user: result.session.user,
            status: "authenticated",
          });
        }
        return result;
      } catch (err) {
        const message =
          err instanceof AuthServiceError
            ? err.message
            : AUTH_MESSAGES.GENERIC_ERROR;
        updateSnapshot({
          status: "unauthenticated",
          error: message,
        });
        throw err;
      }
    },
    [setPendingVerificationEmail]
  );

  const logout = useCallback(async () => {
    await authService.logout();
    writeStoredSession(null);
    setPendingVerificationEmail("");
    updateSnapshot({
      user: null,
      error: null,
      status: "unauthenticated",
    });
  }, [setPendingVerificationEmail]);

  const requestPasswordReset = useCallback(
    async (payload: ForgotPasswordPayload) => {
      updateSnapshot({ error: null });
      return authService.requestPasswordReset(payload);
    },
    []
  );

  const resetPassword = useCallback(
    async (payload: ResetPasswordPayload, targetEmail?: string) => {
      updateSnapshot({ error: null });
      return authService.resetPassword(payload, targetEmail);
    },
    []
  );

  const verifyEmail = useCallback(
    async (payload: VerifyEmailPayload) => {
      updateSnapshot({ error: null });
      const result = await authService.verifyEmail(payload);
      if (result.verified) {
        setPendingVerificationEmail("");
        const current = ensureClientSnapshot();
        if (current.status === "verification_required") {
          updateSnapshot({ status: "unauthenticated" });
        }
      }
      return result;
    },
    [setPendingVerificationEmail]
  );

  const resendVerificationEmail = useCallback(async (email: string) => {
    updateSnapshot({ error: null });
    return authService.resendVerificationEmail(email);
  }, []);

  const updateProfile = useCallback(async (payload: UpdateProfilePayload) => {
    updateSnapshot({ error: null });
    const current = ensureClientSnapshot();
    const activeUserId = current.user?.id ?? "usr-001";
    const result = await authService.updateProfile(activeUserId, payload);
    const existing = readStoredSession();
    if (existing) {
      writeStoredSession({
        ...existing,
        user: result.user,
      });
    }
    updateSnapshot({ user: result.user });
    return result;
  }, []);

  const changePassword = useCallback(async (payload: ChangePasswordPayload) => {
    updateSnapshot({ error: null });
    const current = ensureClientSnapshot();
    const activeUserId = current.user?.id ?? "usr-001";
    return authService.changePassword(activeUserId, payload);
  }, []);

  const simulateSessionExpired = useCallback(() => {
    writeStoredSession(null);
    updateSnapshot({
      user: null,
      status: "session_expired",
      error: AUTH_MESSAGES.SESSION_EXPIRED,
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      clearError,
      setPendingVerificationEmail,
      login,
      logout,
      requestPasswordReset,
      resetPassword,
      verifyEmail,
      resendVerificationEmail,
      updateProfile,
      changePassword,
      simulateSessionExpired,
    }),
    [
      state,
      clearError,
      setPendingVerificationEmail,
      login,
      logout,
      requestPasswordReset,
      resetPassword,
      verifyEmail,
      resendVerificationEmail,
      updateProfile,
      changePassword,
      simulateSessionExpired,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
