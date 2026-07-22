import { type ReactNode } from "react";

import { hasAnyRole, hasMinimumRole, type Role } from "@/lib/auth";
import { verifySession } from "@/lib/auth-dal";

type ServerRoleGuardProps = {
  /** Render children only if the user's role is at least this privileged. */
  minRole?: Role;
  /** Render children only if the user's role is exactly one of these. */
  roles?: readonly Role[];
  /** Content to render when the role check fails. Defaults to `null`. */
  fallback?: ReactNode;
  children: ReactNode;
};

/**
 * Server-side conditional rendering based on the **verified** user role.
 *
 * Unlike the client `RoleGuard`, this calls the DAL's `verifySession()`
 * (memoized per render pass) so the check is **authoritative** — the backend
 * verifies the JWT signature. Use in Server Components to gate sensitive UI
 * that should never reach an unauthorized user's HTML payload.
 *
 * Use `minRole` (hierarchy) OR `roles` (exact allow-list), not both; if both
 * are supplied, `minRole` takes precedence.
 */
export async function ServerRoleGuard({
  minRole,
  roles,
  fallback = null,
  children,
}: ServerRoleGuardProps) {
  const session = await verifySession();
  const allowed = session
    ? minRole
      ? hasMinimumRole(session.user.role, minRole)
      : roles
        ? hasAnyRole(session.user.role, roles)
        : true
    : false;

  return <>{allowed ? children : fallback}</>;
}
