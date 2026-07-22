import "server-only";

import { cookies } from "next/headers";

import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_MAX_AGE,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_MAX_AGE,
  tokenCookieOptions,
} from "@/lib/auth";

/**
 * Server-only auth helpers that touch the cookie store.
 *
 * Kept separate from `lib/auth.ts` so that client components can safely import
 * the shared constants/types/pure helpers without pulling in `cookies()` or
 * the `server-only` side-effect import (which throws in a client module).
 */

/**
 * Exchange the refresh token for a new access token by calling the backend
 * `/api/auth/refresh` endpoint. On success the new access token is written
 * back into the response cookies so subsequent reads in the same request
 * see the fresh value.
 *
 * Returns the new access token, or `null` if the refresh failed (e.g. the
 * refresh token is also expired) — in which case the caller should treat
 * the session as ended.
 */
export async function refreshAccessToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

  if (!refreshToken) return null;

  try {
    const res = await fetch(`${process.env.BACKEND_API_URL}/api/auth/refresh-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `${REFRESH_TOKEN_COOKIE}=${refreshToken}`,
      },
      cache: "no-store",
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      success?: boolean;
      data?: { accessToken?: string; refreshToken?: string };
    };

    const tokens = data?.data;
    const newAccessToken = tokens?.accessToken;
    if (!newAccessToken) return null;

    cookieStore.set(ACCESS_TOKEN_COOKIE, newAccessToken, {
      ...tokenCookieOptions,
      maxAge: ACCESS_TOKEN_MAX_AGE,
    });

    // Some backends rotate the refresh token too — persist it if present.
    if (tokens.refreshToken) {
      cookieStore.set(REFRESH_TOKEN_COOKIE, tokens.refreshToken, {
        ...tokenCookieOptions,
        maxAge: REFRESH_TOKEN_MAX_AGE,
      });
    }

    return newAccessToken;
  } catch {
    return null;
  }
}

/**
 * Remove both auth cookies. Used by the logout server action.
 */
export async function clearAuthCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_TOKEN_COOKIE);
  cookieStore.delete(REFRESH_TOKEN_COOKIE);
}
