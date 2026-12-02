import { AUTH_MESSAGES } from "@/constants/auth";
import type { LoginPayload, LoginResult } from "@/types/auth";
import { initialDemoUsers, stripDemoSecrets, type DemoUserRecord } from "./users";

export function createDemoLoginStore(): DemoUserRecord[] {
  return initialDemoUsers.map((user) => ({ ...user }));
}

export function simulateDemoDelay(ms = 650): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function evaluateDemoLogin(
  users: DemoUserRecord[],
  payload: LoginPayload
): { ok: true; result: LoginResult } | { ok: false; code: "INVALID_CREDENTIALS" | "SERVER_ERROR"; message: string } {
  const normalizedEmail = payload.email.trim().toLowerCase();

  if (normalizedEmail === "server.error@simbatech.com") {
    return {
      ok: false,
      code: "SERVER_ERROR",
      message: AUTH_MESSAGES.GENERIC_ERROR,
    };
  }

  const found = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail
  );

  if (!found || found.demoAccessKey !== payload.password) {
    return {
      ok: false,
      code: "INVALID_CREDENTIALS",
      message: AUTH_MESSAGES.INVALID_CREDENTIALS,
    };
  }

  if (!found.verified) {
    return {
      ok: true,
      result: {
        status: "verification_required",
        email: found.email,
      },
    };
  }

  const ttlMs = payload.rememberMe ? 7 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000;
  const expiresAt = new Date(Date.now() + ttlMs).toISOString();

  if (found.hasRestrictedAccess) {
    return {
      ok: true,
      result: {
        status: "unauthorized",
        email: found.email,
        session: {
          user: stripDemoSecrets(found),
          rememberMe: payload.rememberMe,
          expiresAt,
        },
      },
    };
  }

  return {
    ok: true,
    result: {
      status: "authenticated",
      email: found.email,
      session: {
        user: stripDemoSecrets(found),
        rememberMe: payload.rememberMe,
        expiresAt,
      },
    },
  };
}
