"use client";

import { type ReactNode } from "react";

import { hasAnyRole, hasMinimumRole, type Role } from "@/lib/auth";
import type { AuthUser } from "@/lib/auth";

type RoleGuardProps = {
  /** The authenticated user whose role is checked. */
  user: AuthUser | null | undefined;
  /** Render children only if the user's role is at least this privileged. */
  minRole?: Role;
  /** Render children only if the user's role is exactly one of these. */
  roles?: readonly Role[];
  /** Content to render when the role check fails. Defaults to `null`. */
  fallback?: ReactNode;
  children: ReactNode;
};

/**
 * Conditionally render children based on the authenticated user's role.
 *
 * ⚠️ Client-side, OPTIMISTIC guard: relies on `user.role` fetched server-side
 * and passed as a prop. Safe for UX-level conditional rendering (show/hide
 * buttons, menu items, badges) but NOT a security boundary — a client can
 * bypass it. Authoritative access control happens server-side in the DAL.
 *
 * Use `minRole` (hierarchy) OR `roles` (exact allow-list), not both; if both
 * are supplied, `minRole` takes precedence.
 */
export function RoleGuard({
  user,
  minRole,
  roles,
  fallback = null,
  children,
}: RoleGuardProps) {
  const allowed = minRole
    ? hasMinimumRole(user?.role, minRole)
    : roles
      ? hasAnyRole(user?.role, roles)
      : true;

  return <>{allowed ? children : fallback}</>;
}
