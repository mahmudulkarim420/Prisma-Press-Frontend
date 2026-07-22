/**
 * Shared auth constants, types, and pure helpers.
 *
 * This module is safe to import from BOTH server and client components — it
 * contains no `cookies()` calls and no `server-only` side-effect import.
 * Server-only functions that touch cookies live in `lib/auth-server.ts`.
 */

/**
 * Cookie names used for the dual-token (access + refresh) auth strategy.
 * Kept in one place so server actions, the proxy, and `getMe` stay in sync.
 */
export const ACCESS_TOKEN_COOKIE = "access_token";
export const REFRESH_TOKEN_COOKIE = "refresh_token";

/** Lifespans (in seconds) used when (re)issuing the cookies. */
export const ACCESS_TOKEN_MAX_AGE = 60 * 60 * 24; // 1 day
export const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/** Shared cookie options so every set/delete behaves identically. */
export const tokenCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
};

/**
 * The public user shape returned by the backend `/api/users/me` endpoint
 * and consumed by every client component (navbar, profile, dashboard).
 */
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "author" | "user";
  image?: string | null;
};

/**
 * Normalized result of `getMe`. Either a logged-in user or a structured
 * failure. Keeping this flat makes it easy to branch on in Server
 * Components without try/catch.
 */
export type GetMeResult =
  | { success: true; user: AuthUser }
  | { success: false; message: string };

/**
 * The raw payload the backend returns for `/api/users/me`.
 * The /me endpoint wraps user data under `data.profile`.
 * We also support `data.user` and flat `data` for flexibility.
 */
type BackendMeResponse = {
  success?: boolean;
  statusCode?: number;
  message?: string;
  data?: {
    // /api/users/me returns: { data: { profile: {...} } }
    profile?: Partial<AuthUser> & { [key: string]: unknown };
    // Some endpoints return: { data: { user: {...} } }
    user?: Partial<AuthUser> & { [key: string]: unknown };
  } & Partial<AuthUser> & { [key: string]: unknown };
};

/**
 * Derive a stable `AuthUser` from whatever the backend returned.
 * Handles `data` being the user, `data.user` being the user, or a flat user.
 */
export function normalizeUser(
  raw: BackendMeResponse | undefined | null
): AuthUser | null {
  if (!raw) return null;

  // The /api/users/me endpoint returns: { data: { profile: { id, name, ... } } }
  // Other endpoints may return: { data: { user: {...} } } or { data: {...} }
  // We try all known nesting patterns in priority order.
  // The candidate is one of several nesting shapes, all of which expose
  // the AuthUser fields we read below. We type it as a record so the
  // property accesses stay type-safe without resorting to `any`.
  type UserCandidate = Partial<AuthUser> & { [key: string]: unknown };

  const candidate = (
    raw.data?.profile ??   // ← /me response: data.profile
    raw.data?.user ??      // ← alternative: data.user
    raw.data ??            // ← flat: data directly
    raw                    // ← completely flat response
  ) as UserCandidate;

  const candidateId = candidate?.id ?? candidate?._id;
  if (!candidate || !candidateId || !candidate.email) return null;

  // Backend returns role as uppercase ("USER", "ADMIN"), but AuthUser expects
  // lowercase ("user", "admin"). We normalise here to avoid mismatches.
  const rawRole = (candidate.role as string | undefined)?.toLowerCase() as
    | AuthUser["role"]
    | undefined;

  return {
    id: String(candidateId),
    name: candidate.name ?? candidate.email.split("@")[0],
    email: candidate.email,
    role: rawRole ?? "user",
    image:
      candidate.image ??
      (candidate.profilePhoto as string | null | undefined) ??
      null,
  };
}

/**
 * Build the initials shown in the avatar fallback when no image is set.
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/* ------------------------------------------------------------------ *
 * Role-Based Access Control (RBAC)
 *
 * Pure, framework-agnostic helpers (no I/O, no `server-only`) — safe
 * in client, server, and proxy (Node) contexts.
 *
 * Security model (two layers, per the Next.js auth guide):
 *   1. Optimistic — `getRoleFromToken()` decodes the JWT WITHOUT
 *      signature verification (the frontend lacks the signing secret).
 *      UNTRUSTED: used only for proxy redirects / post-login routing,
 *      never to authorize data access.
 *   2. Authoritative — `getMe()` hits the backend, which verifies the
 *      signature server-side. Only THIS role may authorize access.
 * ------------------------------------------------------------------ */

/** The three roles the application recognises. Mirrors `AuthUser["role"]`. */
export type Role = AuthUser["role"];

/** Numeric privilege ranking — higher = more privileged. */
export const ROLE_HIERARCHY: Record<Role, number> = {
  user: 0,
  author: 1,
  admin: 2,
};

/** Default dashboard path per role (post-login redirect / proxy bounce). */
export const DASHBOARD_PATH_FOR_ROLE: Record<Role, string> = {
  user: "/user-dashboard",
  author: "/author-dashboard",
  admin: "/admin-dashboard",
};

/** Explicit allow-list of roles per protected dashboard (admin sees all). */
export const ROUTE_ROLE_ACCESS: Record<string, Role[]> = {
  "/admin-dashboard": ["admin"],
  "/author-dashboard": ["author", "admin"],
  "/user-dashboard": ["user", "author", "admin"],
};

/** Does `userRole` meet the `minRole` privilege threshold? */
export function hasMinimumRole(
  userRole: Role | undefined | null,
  minRole: Role
): boolean {
  if (!userRole) return false;
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[minRole];
}

/** Is `userRole` exactly one of the allowed `roles` (no hierarchy)? */
export function hasAnyRole(
  userRole: Role | undefined | null,
  roles: readonly Role[]
): boolean {
  if (!userRole) return false;
  return roles.includes(userRole);
}

/** Shorthand for a single-role check. */
export function hasRole(
  userRole: Role | undefined | null,
  role: Role
): boolean {
  return userRole === role;
}

/** Resolve the protected-route prefix a pathname belongs to, or `null`. */
export function getProtectedRoutePrefix(pathname: string): string | null {
  // Longest-first so overlapping prefixes resolve correctly.
  const prefixes = Object.keys(ROUTE_ROLE_ACCESS).sort(
    (a, b) => b.length - a.length
  );
  for (const prefix of prefixes) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      return prefix;
    }
  }
  return null;
}

/** Is `pathname` a protected route that `userRole` may enter? */
export function isRouteAllowedForRole(
  pathname: string,
  userRole: Role | undefined | null
): boolean {
  const prefix = getProtectedRoutePrefix(pathname);
  if (!prefix) return true;
  return hasAnyRole(userRole, ROUTE_ROLE_ACCESS[prefix]);
}

/** Dashboard path for a role; falls back to user-dashboard for unknowns. */
export function getDashboardPathForRole(role: Role | undefined | null): string {
  if (role && role in DASHBOARD_PATH_FOR_ROLE) {
    return DASHBOARD_PATH_FOR_ROLE[role];
  }
  return DASHBOARD_PATH_FOR_ROLE.user;
}

/* ------------------------------------------------------------------ *
 * JWT decoding (UNTRUSTED — optimistic only)
 * ------------------------------------------------------------------ */

/** JWT payload shape. Accepts common role claim names and normalises. */
export type JwtPayload = {
  sub?: string;
  role?: string;
  roles?: string[];
  "https://hasura.io/jwt/claims"?: {
    "x-hasura-default-role"?: string;
    "x-hasura-allowed-roles"?: string[];
  };
  exp?: number;
  iat?: number;
  [key: string]: unknown;
};

/** Decode a base64url string to UTF-8 (works in browser and Node). */
function base64UrlDecode(input: string): string {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + "=".repeat(pad);
  const binary = atob(padded);
  if (typeof TextDecoder !== "undefined") {
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8").decode(bytes);
  }
  return decodeURIComponent(escape(binary));
}

/**
 * Decode a JWT payload WITHOUT signature verification.
 * ⚠️ UNTRUSTED — use only for optimistic UX, never to authorize access.
 * Returns `null` for malformed tokens.
 */
export function decodeJwtPayload<T = JwtPayload>(
  token: string | undefined | null
): T | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const json = base64UrlDecode(parts[1]);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

/**
 * Extract a normalised lowercase `Role` from an access-token JWT.
 * Tries `role`, `roles[0]`, then Hasura namespaced claims. UNTRUSTED.
 */
export function getRoleFromToken(
  token: string | undefined | null
): Role | null {
  const payload = decodeJwtPayload<JwtPayload>(token);
  if (!payload) return null;

  const candidates: (string | undefined)[] = [
    payload.role,
    payload.roles?.[0],
    payload["https://hasura.io/jwt/claims"]?.["x-hasura-default-role"],
  ];

  for (const raw of candidates) {
    if (typeof raw !== "string" || !raw) continue;
    const normalized = raw.toLowerCase();
    if (normalized === "user" || normalized === "author" || normalized === "admin") {
      return normalized;
    }
  }

  return null;
}
