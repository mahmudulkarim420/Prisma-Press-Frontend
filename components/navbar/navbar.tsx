"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Newspaper } from "lucide-react";

import { getDashboardNavItem, isActivePath, navItems } from "./nav-config";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";
import { cn } from "@/lib/utils";
import type { AuthUser } from "@/lib/auth";

/**
 * Top-level site navigation.
 * Layout: [mobile menu] [logo] ... [desktop links] ... [user menu].
 * Desktop links are hidden below `md` (mobile sheet takes over). The
 * `user` prop (fetched server-side in the root layout) drives the avatar
 * dropdown vs. "Sign in" / "Register" buttons.
 */
export function Navbar({ user }: { user?: AuthUser | null }) {
  const pathname = usePathname();

  // Public links + a role-specific "Dashboard" link when signed in.
  const dashboardItem = getDashboardNavItem(user?.role);
  const items = dashboardItem ? [...navItems, dashboardItem] : navItems;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* Mobile menu trigger (hidden on desktop) */}
        <MobileNav user={user} />

        {/* Logo / brand */}
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md font-semibold tracking-tight"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Newspaper className="size-5" />
          </span>
          <span className="text-lg">Prisma Press</span>
        </Link>

        {/* Desktop navigation links (hidden on mobile) */}
        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {items.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Button
                key={item.href}
                variant="ghost"
                size="sm"
                nativeButton={false}
                className={cn(
                  "gap-1.5 text-muted-foreground hover:text-foreground",
                  active && "bg-accent text-foreground"
                )}
                render={<Link href={item.href} />}
              >
                {item.title}
              </Button>
            );
          })}
        </nav>

        {/* Right-aligned actions: auth state drives what is shown. */}
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <UserMenu user={user} />
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                className="hidden sm:inline-flex"
                render={<Link href="/login" />}
              >
                Sign in
              </Button>
              <Button
                size="sm"
                nativeButton={false}
                className="hidden sm:inline-flex"
                render={<Link href="/register" />}
              >
                Get started
              </Button>
              {/* Compact sign-in for very small screens */}
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                className="sm:hidden"
                render={<Link href="/login" />}
              >
                Sign in
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
