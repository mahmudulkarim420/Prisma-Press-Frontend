"use server";

import { refreshAccessToken } from "@/lib/auth-server";

/** Result of {@link getNewAccessToken}. The access token itself is never returned — it's persisted in the httpOnly cookie. */
export type RefreshResult = {
  success: boolean;
  message: string;
};

/**
 * Server Action: exchange the refresh-token cookie for a new access token.
 *
 * Delegates to `refreshAccessToken()` (in `lib/auth-server.ts`), which calls
 * the backend `/api/auth/refresh-token` endpoint and writes the new access
 * token (and a rotated refresh token, if the backend returns one) back into
 * the httpOnly cookies. The access token is NEVER returned to the client —
 * it stays cookie-only so client JS can't read it.
 *
 * Returns a structured result so the caller can react to failure (e.g. by
 * redirecting to `/login`).
 */
export async function getNewAccessToken(): Promise<RefreshResult> {
  try {
    const newAccessToken = await refreshAccessToken();

    if (!newAccessToken) {
      return {
        success: false,
        message: "Session expired. Please log in again.",
      };
    }

    return {
      success: true,
      message: "Access token refreshed.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to refresh the session. Please try again.",
    };
  }
}