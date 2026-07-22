"use client";

import Link from "next/link";
import { Crown, Lock, Sparkles, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type PremiumPaywallProps = {
  /** Whether the current user has access to premium content. */
  hasAccess: boolean;
  /** The preview text to show before the paywall (first paragraph or excerpt). */
  preview: string;
  /** The full article body to render when the user has access. */
  children: React.ReactNode;
  /** Whether the current user is logged in. When true, only the Subscribe
   *  CTA is shown; when false, the Sign in CTA is shown instead. */
  isLoggedIn?: boolean;
};

/**
 * Premium content paywall.
 *
 * When `hasAccess` is false, renders a blurred preview of the article
 * followed by a subscription CTA. When true, renders the full article body.
 *
 * This mirrors the subscription flow documented in API.md: premium posts
 * (`isPremium: true`) are only fully visible to users with an active
 * subscription (`GET /api/subscription/status` returns non-null).
 */
export function PremiumPaywall({
  hasAccess,
  preview,
  children,
  isLoggedIn = false,
}: PremiumPaywallProps) {
  if (hasAccess) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      {/* Blurred preview */}
      <div
        aria-hidden
        className="pointer-events-none select-none blur-sm opacity-60"
      >
        <div className="prose prose-neutral max-w-none dark:prose-invert">
          <p className="text-lg leading-relaxed text-foreground/90 first-letter:float-left first-letter:mr-3 first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.8] first-letter:text-primary">
            {preview}
          </p>
          <p className="leading-relaxed text-muted-foreground">
            The rest of this article continues with in-depth analysis,
            code examples, and practical takeaways…
          </p>
        </div>
      </div>

      {/* Gradient fade + paywall card */}
      <div className="absolute inset-x-0 bottom-0 top-1/2 bg-gradient-to-b from-transparent to-background" />

      <div className="relative -mt-20 rounded-xl border-2 border-primary/20 bg-card p-6 shadow-lg sm:p-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-primary/10">
            <Lock className="size-7 text-primary" />
          </div>

          <div className="space-y-1">
            <Badge variant="secondary" className="gap-1.5">
              <Crown className="size-3.5" />
              Premium content
            </Badge>
            <h3 className="text-xl font-bold tracking-tight">
              This story is for subscribers
            </h3>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Join Prisma Press Premium to unlock this article and every
              other premium story. No ads, no limits — just great
              journalism.
            </p>
          </div>

          <ul className="flex flex-col gap-2 text-sm sm:flex-row sm:gap-6">
            {[
              "Unlimited premium articles",
              "Ad-free reading",
              "Early access to features",
            ].map((feature) => (
              <li
                key={feature}
                className="flex items-center gap-2 text-muted-foreground"
              >
                <Check className="size-4 text-emerald-500" />
                {feature}
              </li>
            ))}
          </ul>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {isLoggedIn ? (
              <Button
                nativeButton={false}
                render={<Link href="/subscription" />}
                className="gap-1.5"
              >
                <Sparkles className="size-4" />
                Subscribe for $5/month
              </Button>
            ) : (
              <Button
                nativeButton={false}
                render={<Link href="/login" />}
                variant="outline"
              >
                Sign in
              </Button>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            Cancel anytime · Secure payment via Stripe
          </p>
        </div>
      </div>
    </div>
  );
}
