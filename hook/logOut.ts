"use server";

import { revalidateTag } from "next/cache";

import { REFRESH_TOKEN_COOKIE } from "@/lib/auth";
import { clearAuthCookies, refreshAccessToken } from "@/lib/auth-server";
import { getAccessTokenValue, getRefreshTokenValue } from "./getMe";

/**
 * Server Action: log the current user out.
 *
 * Steps:
 *   1. Best-effort call the backend `POST /api/auth/logout` endpoint so the
 *      server can invalidate the session. That endpoint is protected by the
 *      backend's `auth()` middleware, so it authenticates via the access
 *      token sent as a `Bearer` header (the same way `/api/users/me` does).
 *      The refresh token is also forwarded (as a cookie and in the body) so
 *      the backend can blocklist/rotate it. If the access token has expired,
 *      we refresh it once and retry — mirroring the `getMe` flow — so the
 *      server-side session is still invalidated.
 *   2. Delete the `access_token` and `refresh_token` httpOnly cookies.
 *   3. Invalidate cached profile data.
 *
 * WHY we don't call redirect() here:
 * Same reason as loginAction — calling redirect() from a Server Action does
 * a soft navigation that does NOT re-run the root layout, so the Navbar
 * would stay showing the user's name/avatar even after logout. Instead we
 * return normally, and the LogoutButton calls router.refresh() + router.push()
 * which forces a full server component re-render with cleared cookies.
 *
 * The backend call is best-effort: any network/backend failure is swallowed
 * so local logout (cookie clearing) always succeeds and the user is never
 * stuck logged in because the backend was unreachable.
 */
export async function logout(): Promise<void> {
  // 1. Notify the backend (best-effort).
  await notifyBackendLogout();

  // 2. Clear local auth cookies.
  await clearAuthCookies();

  // 3. Invalidate cached profile data (stale-while-revalidate).
  //    Next.js 16 requires a cache profile as the 2nd argument; 'max' marks
  //    the tagged data as stale and refreshes it in the background.
  revalidateTag("my-profile", "max");
}

/**
 * Call the backend `POST /api/auth/logout` endpoint.
 *
 * The endpoint is authenticated, so we send the access token as a Bearer
 * header. If the access token is missing or rejected (expired), we try to
 * refresh it once and retry — exactly like `getMe` does for `/api/users/me`.
 * All errors are swallowed: logout must still succeed locally even if the
 * backend is unreachable or rejects the call.
 */
async function notifyBackendLogout(): Promise<void> {
  const refreshToken = await getRefreshTokenValue();
  if (!refreshToken) return; // Nothing to invalidate server-side.

  const accessToken = await getAccessTokenValue();

  // First attempt with the current access token (if we have one).
  if (accessToken) {
    const ok = await callBackendLogout(accessToken, refreshToken);
    if (ok) return;
  }

  // Access token missing or rejected (expired) — refresh once and retry.
  const newAccessToken = await refreshAccessToken();
  if (newAccessToken) {
    await callBackendLogout(newAccessToken, refreshToken);
  }
  // If refresh also failed, the session is already effectively dead;
  // local cookie clearing below still logs the user out.
}

/**
 * Perform the actual `POST /api/auth/logout` request.
 *
 * @returns `true` if the backend accepted the logout (2xx), `false` if the
 *          access token was rejected (401/403) so the caller can refresh and
 *          retry. Any other failure is swallowed and returns `true` to stop
 *          the retry loop (we don't want to refresh on a 500, for example).
 */
async function callBackendLogout(
  accessToken: string,
  refreshToken: string
): Promise<boolean> {
  try {
    const res = await fetch(`${process.env.BACKEND_API_URL}/api/auth/logout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        Cookie: `${REFRESH_TOKEN_COOKIE}=${refreshToken}`,
      },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });

    // 401 / 403 means the access token is invalid/expired -> signal retry.
    if (res.status === 401 || res.status === 403) {
      return false;
    }

    return true;
  } catch {
    // Network/backend error — treat as "done" so we don't retry pointlessly.
    return true;
  }
}
