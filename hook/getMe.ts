import "server-only";

import { cookies } from "next/headers";

import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  getInitials,
  normalizeUser,
  tokenCookieOptions,
  ACCESS_TOKEN_MAX_AGE,
  type AuthUser,
  type GetMeResult,
} from "@/lib/auth";
import { refreshAccessToken } from "@/lib/auth-server";

/**
 * Fetch the currently logged-in user from the backend `/api/users/me`
 * endpoint, using the access token stored in the httpOnly cookie.
 *
 * Flow:
 *   1. No access token cookie  -> not logged in (structured failure).
 *   2. Call `/api/users/me` with the access token.
 *      - 200 + valid user  -> return it.
 *      - 401/403 (token expired) -> try `refreshAccessToken()` once,
 *        then retry `/api/users/me` with the new token.
 *      - still failing -> structured failure.
 *
 * This is a plain async server function (NOT a server action) so it can be
 * called directly from Server Components / layouts to read the session.
 * It uses `cache: "no-store"` so the navbar always reflects the live
 * auth state instead of a stale cached response.
 */
export async function getMe(): Promise<GetMeResult> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;

  // 1. No access token at all -> the user is simply not logged in.
  if (!accessToken) {
    return { success: false, message: "User not logged in!" };
  }

  // 2. First attempt with the current access token.
  let user = await fetchMe(accessToken);

  // 3. If the access token was rejected, try to refresh it once and retry.
  if (!user) {
    const newAccessToken = await refreshAccessToken();
    if (newAccessToken) {
      user = await fetchMe(newAccessToken);
    }
  }

  if (!user) {
    return { success: false, message: "Session expired. Please log in again." };
  }

  return { success: true, user };
}

/**
 * Low-level helper that performs the actual `/api/users/me` request for a
 * given token and returns a normalized `AuthUser`, or `null` if the token
 * was rejected (so the caller can decide to refresh).
 */
async function fetchMe(token: string): Promise<AuthUser | null> {
  try {
    const res = await fetch(`${process.env.BACKEND_API_URL}/api/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    // 401 / 403 means the access token is invalid/expired -> signal refresh.
    if (res.status === 401 || res.status === 403) {
      return null;
    }

    if (!res.ok) {
      return null;
    }

    const raw = await res.json();
    return normalizeUser(raw);
  } catch {
    return null;
  }
}

/**
 * Convenience wrapper used by the logout server action: read the refresh
 * token cookie value (without throwing) so the backend can invalidate it.
 */
export async function getRefreshTokenValue(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(REFRESH_TOKEN_COOKIE)?.value ?? null;
}

/**
 * Convenience wrapper used by the logout server action: read the access
 * token cookie value (without throwing) so it can be sent as a Bearer
 * token to the backend's authenticated `/api/auth/logout` endpoint.
 */
export async function getAccessTokenValue(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(ACCESS_TOKEN_COOKIE)?.value ?? null;
}

/**
 * Re-exported helpers so callers that already import from `@/hook/getMe`
 * (the existing import path in the codebase) keep working.
 */
export {
  getInitials,
  tokenCookieOptions,
  ACCESS_TOKEN_MAX_AGE,
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
};
export type { AuthUser, GetMeResult };
