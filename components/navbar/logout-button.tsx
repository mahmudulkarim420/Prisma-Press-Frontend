"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { logout } from "@/hook/logOut";

/**
 * Reusable logout control.
 *
 * Invokes the `logout` Server Action inside a `useTransition` so the button
 * shows a pending state and the UI stays responsive. After logout succeeds,
 * we call router.refresh() to force the root layout's getMe() to re-run
 * (with cleared cookies, it returns null), then router.push("/login").
 *
 * `variant="item"` renders the button as a plain dropdown-menu-style row
 * (used inside the user menu); `variant="button"` renders a standalone
 * outline button (used in the mobile sheet).
 */
export function LogoutButton({
  variant = "item",
  className,
  label = "Log out",
  onClick,
}: {
  variant?: "item" | "button";
  className?: string;
  label?: string;
  /**
   * Called immediately when the button is clicked, before the logout
   * transition starts. Useful for closing containing UI (e.g. the mobile
   * sheet) so it doesn't stay open during the redirect.
   */
  onClick?: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    // Close any containing UI right away for a snappy feel.
    onClick?.();
    startTransition(async () => {
      try {
        await logout();
        toast.success("Logged out successfully.");
        // router.refresh() forces the root layout to re-run getMe() which now
        // returns null (cookies cleared), so the Navbar updates to show Sign In.
        router.refresh();
        router.push("/login");
      } catch {
        toast.error("Failed to log out. Please try again.");
      }
    });
  }

  if (variant === "button") {
    return (
      <Button
        variant="outline"
        size="sm"
        nativeButton
        onClick={handleLogout}
        disabled={isPending}
        className={cn("w-full gap-2", className)}
      >
        <LogOut className="size-4" />
        {isPending ? "Logging out..." : label}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isPending}
      className={cn(
        "flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-sm text-destructive outline-hidden transition-colors hover:bg-destructive/10 disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
    >
      <LogOut className="text-destructive" />
      <span>{isPending ? "Logging out..." : label}</span>
    </button>
  );
}
