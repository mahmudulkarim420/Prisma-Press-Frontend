import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import {
  getDashboardPathForRole,
  getProtectedRoutePrefix,
  hasAnyRole,
  hasMinimumRole,
  isRouteAllowedForRole,
  ROUTE_ROLE_ACCESS,
  type Role,
} from "@/lib/auth";
import { getMe } from "@/hook/getMe";

/* ------------------------------------------------------------------ *
 * Data Access Layer (DAL) — the authoritative, server-verified entry
 * point for authorization decisions.
 *
 * `verifySession()` → `getMe()` → backend `/api/users/me`, which
 * verifies the JWT signature server-side. The `AuthUser.role` returned
 * here is the ONLY value that may authorize access. The optimistic
 * checks in `proxy.ts` (JWT decoded without verification) are NOT a
 * security boundary; this DAL is. `cache()` memoizes per render pass.
 * ------------------------------------------------------------------ */

/** Verified session: the authenticated user. `null` lets callers decide how to handle guests. */
export type VerifiedSession = {
  isAuth: true;
  user: import("@/lib/auth").AuthUser;
};

/** Verify the session against the backend; returns `null` if unauthenticated. Memoized per render pass. */
export const verifySession = cache(async (): Promise<VerifiedSession | null> => {
  const me = await getMe();
  if (!me.success) return null;
  return { isAuth: true, user: me.user };
});

/**
 * Authoritative guard for protected routes. Redirects unauthenticated
 * users to `/login` and wrong-role users to their own dashboard.
 * ⚠️ `redirect()` throws — call OUTSIDE any try/catch.
 */
export async function requireSessionForRoute(
  pathname: string
): Promise<VerifiedSession["user"]> {
  const session = await verifySession();

  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
  }

  if (!isRouteAllowedForRole(pathname, session.user.role)) {
    redirect(getDashboardPathForRole(session.user.role));
  }

  return session.user;
}

/** Authoritative exact-role guard for Server Actions / Route Handlers. Returns the user or `null` (403-style). */
export async function requireRole(
  role: Role
): Promise<VerifiedSession["user"] | null> {
  const session = await verifySession();
  if (!session) return null;
  if (!hasAnyRole(session.user.role, [role])) return null;
  return session.user;
}

/** Authoritative minimum-role guard (admits the role and any more-privileged one). Returns the user or `null`. */
export async function requireMinimumRole(
  minRole: Role
): Promise<VerifiedSession["user"] | null> {
  const session = await verifySession();
  if (!session) return null;
  if (!hasMinimumRole(session.user.role, minRole)) return null;
  return session.user;
}

/** The dashboard path for the current user's verified role, or `null` if unauthenticated. */
export async function getVerifiedDashboardPath(): Promise<string | null> {
  const session = await verifySession();
  if (!session) return null;
  return getDashboardPathForRole(session.user.role);
}

/** Re-export route access helpers for server-side introspection. */
export { ROUTE_ROLE_ACCESS, getProtectedRoutePrefix };
