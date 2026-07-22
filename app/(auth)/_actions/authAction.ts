"use server";

import { cookies } from "next/headers";

import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_MAX_AGE,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_MAX_AGE,
  getDashboardPathForRole,
  getRoleFromToken,
  isRouteAllowedForRole,
  tokenCookieOptions,
} from "@/lib/auth";
import type { AuthState } from "./auth-types";

/** Raw payload the backend returns for login/register. */
type AuthResponse = {
  success?: boolean;
  statusCode?: number;
  message?: string;
  data?: {
    accessToken?: string;
    refreshToken?: string;
  };
};

/** Persist access + refresh tokens in httpOnly cookies. Shared by login and register. */
async function saveSessionTokens(accessToken: string, refreshToken: string) {
  const cookieStore = await cookies();
  cookieStore.set(ACCESS_TOKEN_COOKIE, accessToken, {
    ...tokenCookieOptions,
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });
  cookieStore.set(REFRESH_TOKEN_COOKIE, refreshToken, {
    ...tokenCookieOptions,
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });
}

/**
 * Login Server Action.
 *
 * Returns `redirectTo` in state instead of calling `redirect()`: a Server
 * Action `redirect()` is a client-side soft nav that does NOT re-run the
 * root layout, so `getMe()` wouldn't pick up the new cookies and the Navbar
 * would stay stuck on "Sign In". The client form calls `router.refresh()`
 * (re-runs all server components) then `router.push(redirectTo)`.
 */
export async function loginAction(
  prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { success: false, message: "Email and password are required." };
  }

  let data: AuthResponse;
  try {
    const res = await fetch(`${process.env.BACKEND_API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });
    data = (await res.json()) as AuthResponse;
  } catch {
    return {
      success: false,
      message: "Unable to reach the server. Please try again.",
    };
  }

  if (!data.success) {
    return { success: false, message: data.message ?? "Login failed." };
  }

  const accessToken = data.data?.accessToken;
  const refreshToken = data.data?.refreshToken;
  if (!accessToken || !refreshToken) {
    return { success: false, message: "Invalid response from server." };
  }

  await saveSessionTokens(accessToken, refreshToken);

  // Optimistically decode the role (no signature verification — backend verifies on next /me call)
  // so we can route the user straight to their role's dashboard.
  const optimisticRole = getRoleFromToken(accessToken);
  const roleDashboard = getDashboardPathForRole(optimisticRole);

  // Honor callbackUrl only if this role may enter it; otherwise fall back to the user's own dashboard.
  const requestedCallback = String(formData.get("callbackUrl") ?? "/");
  const redirectTo =
    requestedCallback && requestedCallback !== "/"
      ? isRouteAllowedForRole(requestedCallback, optimisticRole)
        ? requestedCallback
        : roleDashboard
      : roleDashboard;

  return {
    success: true,
    message: "Login successful! Welcome back.",
    redirectTo,
  };
}

/** Register Server Action. Same `redirectTo` pattern as `loginAction` (see above). */
export async function registerAction(
  prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const name = String(formData.get("name") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!name || !email || !password) {
    return { success: false, message: "All fields are required." };
  }

  let data: AuthResponse;
  try {
    const res = await fetch(`${process.env.BACKEND_API_URL}/api/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
      cache: "no-store",
    });
    data = (await res.json()) as AuthResponse;
  } catch {
    return {
      success: false,
      message: "Unable to reach the server. Please try again.",
    };
  }

  if (!data.success) {
    return { success: false, message: data.message ?? "Registration failed." };
  }

  // Backend returned tokens → auto-login.
  const accessToken = data.data?.accessToken;
  const refreshToken = data.data?.refreshToken;

  if (accessToken && refreshToken) {
    await saveSessionTokens(accessToken, refreshToken);
    return {
      success: true,
      message: "Account created! Welcome.",
      redirectTo: "/",
    };
  }

  // No tokens → send to /login with a "registered" flag.
  return {
    success: true,
    message: "Account created! Please sign in.",
    redirectTo: "/login?registered=true",
  };
}
