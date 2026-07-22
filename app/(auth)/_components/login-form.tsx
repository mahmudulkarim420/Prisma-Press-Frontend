"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { loginAction } from "../_actions/authAction";
import { initialAuthState, type AuthState } from "../_actions/auth-types";

export function LoginForm() {
  const router = useRouter();
  const [state, action, isPending] = useActionState<AuthState, FormData>(
    loginAction,
    initialAuthState
  );

  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  // Show a "Account created!" toast when coming from the register page.
  useEffect(() => {
    if (searchParams.get("registered") === "true") {
      toast.success("Account created! Please sign in.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle the server action result.
  useEffect(() => {
    if (!state?.message) return;

    if (state.success && state.redirectTo) {
      toast.success(state.message);
      // router.refresh() forces the root layout's server component to re-run,
      // which re-executes getMe() and picks up the freshly set auth cookies.
      // Without this, the Navbar stays showing "Sign In" even after login.
      router.refresh();
      router.push(state.redirectTo);
    } else if (!state.success) {
      toast.error(state.message);
    }
  }, [state, router]);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-2xl">Login</CardTitle>
        <CardDescription>
          Enter your email below to login to your account.
        </CardDescription>
      </CardHeader>
      <form action={action}>
        {/* Send the redirect target along with the credentials. */}
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="m@example.com"
              required
              autoComplete="email"
            />
          </div>
          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link href="#" className="text-sm underline">
                Forgot your password?
              </Link>
            </div>
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Logging in..." : "Login"}
          </Button>
        </CardContent>
      </form>
      <CardFooter>
        <div className="w-full text-center text-sm">
          Don{"'"}t have an account?{" "}
          <Link href="/register" className="underline">
            Sign up
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
