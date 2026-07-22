import {
  FileText,
  Home,
  LayoutDashboard,
  Newspaper,
  Settings,
  ShieldCheck,
  User,
  type LucideIcon,
} from "lucide-react";

import {
  getDashboardPathForRole,
  hasAnyRole,
  type Role,
} from "@/lib/auth";

/** Primary nav links (desktop bar + mobile sheet). `roles` restricts an item; omit for public links. */
export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Roles allowed to see this item. Omit/undefined = visible to everyone. */
  roles?: readonly Role[];
};

/** Public nav links — always visible. The role-specific "Dashboard" entry is generated dynamically. */
export const navItems: NavItem[] = [
  { title: "Home", href: "/", icon: Home },
  { title: "News", href: "/news", icon: Newspaper },
];

/** Build the "Dashboard" nav entry for a role, or `null` for logged-out visitors. */
export function getDashboardNavItem(
  role: Role | undefined | null
): NavItem | null {
  if (!role) return null;
  return {
    title: "Dashboard",
    href: getDashboardPathForRole(role),
    icon: LayoutDashboard,
  };
}

/** Links inside the user dropdown menu. `logout` is handled separately (it's an action, not navigation). */
export type UserMenuItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Roles allowed to see this item. Omit/undefined = visible to all roles. */
  roles?: readonly Role[];
};

/** All possible user-menu links. Role-restricted items carry a `roles` array and are filtered per user. */
export const userMenuItems: UserMenuItem[] = [
  { title: "Profile", href: "/user-dashboard/profile", icon: User },
  { title: "My Posts", href: "/user-dashboard/my-posts", icon: FileText },
  { title: "Settings", href: "/user-dashboard/settings", icon: Settings },
  {
    title: "Author Console",
    href: "/author-dashboard",
    icon: Newspaper,
    roles: ["author", "admin"],
  },
  {
    title: "Admin Console",
    href: "/admin-dashboard",
    icon: ShieldCheck,
    roles: ["admin"],
  },
];

/** Filter role-tagged items down to those the given role may see (items without `roles` are always included). */
function filterByRole<T extends { roles?: readonly Role[] }>(
  items: readonly T[],
  role: Role | undefined | null
): T[] {
  return items.filter((item) => !item.roles || hasAnyRole(role, item.roles));
}

/** The user-menu links a role may see, with a role-specific "Dashboard" entry prepended. */
export function getUserMenuItemsForRole(
  role: Role | undefined | null
): UserMenuItem[] {
  const dashboard: UserMenuItem = {
    title: "Dashboard",
    href: getDashboardPathForRole(role),
    icon: LayoutDashboard,
  };
  return [dashboard, ...filterByRole(userMenuItems, role)];
}

/** Is a nav link active? `/` matches exactly; other routes also match nested children (e.g. `/news` matches `/news/123`). */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
