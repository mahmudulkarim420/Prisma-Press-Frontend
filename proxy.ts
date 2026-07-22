import { NextResponse, type NextRequest } from "next/server";

import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_MAX_AGE,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_MAX_AGE,
  getDashboardPathForRole,
  getProtectedRoutePrefix,
  getRoleFromToken,
  isRouteAllowedForRole,
  type Role,
} from "@/lib/auth";

/**
 * Proxy (formerly "middleware" before Next.js 16). Runs before routes render
 * and does three cheap, OPTIMISTIC things:
 *   1. Refresh the access token from the refresh-token cookie if needed.
 *   2. Auth guard: bounce unauth users to `/login`, auth users away from it.
 *   3. Role guard: decode the JWT role WITHOUT signature verification and
 *      redirect role mismatches to the user's own dashboard.
 *
 * ⚠️ SECURITY: Proxy is NOT a security boundary — the decoded role is
 * UNTRUSTED (a client can forge a JWT). Every access decision is re-verified
 * authoritatively in `lib/auth-dal.ts` via the backend `/me` endpoint.
 */

const AUTH_ROUTES = ["/login", "/register"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  // 1. Refresh the access token if we have a refresh token but no access token.
  let response = NextResponse.next();
  let activeAccessToken = accessToken;
  let isAuthenticated = Boolean(accessToken);

  if (!accessToken && refreshToken) {
    const refreshed = await tryRefresh(refreshToken);
    if (refreshed) {
      isAuthenticated = true;
      activeAccessToken = refreshed.accessToken;
      response = NextResponse.next({
        request: {
          headers: request.headers,
        },
      });
      response.cookies.set(ACCESS_TOKEN_COOKIE, refreshed.accessToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        maxAge: ACCESS_TOKEN_MAX_AGE,
      });
      if (refreshed.refreshToken) {
        response.cookies.set(REFRESH_TOKEN_COOKIE, refreshed.refreshToken, {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          secure: process.env.NODE_ENV === "production",
          maxAge: REFRESH_TOKEN_MAX_AGE,
        });
      }
    }
  }

  // 2. Decode the role from the (possibly refreshed) access token. UNTRUSTED — redirects only.
  const optimisticRole: Role | null = getRoleFromToken(activeAccessToken);

  // 3. Route guarding.
  const protectedPrefix = getProtectedRoutePrefix(pathname);
  const isAuthRoute = AUTH_ROUTES.includes(pathname);

  // 3a. Unauthenticated user on a protected route -> /login.
  if (protectedPrefix && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 3b. Authenticated user on /login or /register -> their role's dashboard.
  if (isAuthRoute && isAuthenticated) {
    const target = getDashboardPathForRole(optimisticRole);
    return NextResponse.redirect(new URL(target, request.url));
  }

  // 3c. Role mismatch on a protected dashboard -> the user's own dashboard (optimistic; DAL re-checks).
  if (protectedPrefix && isAuthenticated) {
    if (!isRouteAllowedForRole(pathname, optimisticRole)) {
      const target = getDashboardPathForRole(optimisticRole);
      return NextResponse.redirect(new URL(target, request.url));
    }
  }

  return response;
}

/** Call the backend refresh endpoint. Returns new tokens or `null` on failure. Self-contained (proxy runtime can't import server-only modules). */
async function tryRefresh(
  refreshToken: string
): Promise<{ accessToken: string; refreshToken?: string } | null> {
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
    if (!tokens?.accessToken) return null;

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  } catch {
    return null;
  }
}

/** Run the proxy only on navigable routes (skip assets, API, Next internals). Server Actions are covered too. */
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.svg$).*)"],
};
