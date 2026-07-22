"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu, ShieldCheck } from "lucide-react";

import { getInitials, type AuthUser } from "@/lib/auth";
import { getDashboardNavItem, isActivePath, navItems } from "./nav-config";
import { cn } from "@/lib/utils";
import { LogoutButton } from "./logout-button";

/** Slide-in navigation sheet for small screens. Controlled locally so it closes after a link is tapped; the `user` prop drives the auth section. */
export function MobileNav({ user }: { user?: AuthUser | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Public links + a role-specific "Dashboard" link when signed in.
  const dashboardItem = getDashboardNavItem(user?.role);
  const items = dashboardItem ? [...navItems, dashboardItem] : navItems;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open navigation menu"
          />
        }
      >
        <Menu />
      </SheetTrigger>

      <SheetContent side="left" className="w-72">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>

        <nav className="flex flex-col gap-1 p-4">
          {items.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                )}
              >
                <item.icon className="size-4" />
                {item.title}
              </Link>
            );
          })}
        </nav>

        {/* Auth section */}
        <div className="mt-auto border-t p-4">
          {user ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                  {getInitials(user.name)}
                </div>
                <div className="min-w-0 flex flex-col">
                  <span className="truncate text-sm font-medium">
                    {user.name}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </span>
                  <span className="mt-0.5 inline-flex w-fit items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium capitalize text-primary">
                    <ShieldCheck className="size-2.5" />
                    {user.role}
                  </span>
                </div>
              </div>
              <LogoutButton
                variant="button"
                onClick={() => setOpen(false)}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Button
                nativeButton={false}
                render={<Link href="/login" onClick={() => setOpen(false)} />}
              >
                Sign in
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/register" onClick={() => setOpen(false)} />}
              >
                Create account
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
