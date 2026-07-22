"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Loader2,
  Crown,
  Sparkles,
  X,
  CreditCard,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { MockSubscription, SubscriptionStatus } from "@/lib/mock-data";
import { formatDate } from "@/lib/mock-data";

type Plan = {
  name: string;
  price: string;
  period: string;
  description: string;
  features: { text: string; included: boolean }[];
  cta: string;
  highlighted?: boolean;
};

const PLANS: Plan[] = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Read the public web, no strings attached.",
    features: [
      { text: "Access to all public articles", included: true },
      { text: "Comment on articles", included: true },
      { text: "Weekly newsletter digest", included: true },
      { text: "Premium-only stories", included: false },
      { text: "Ad-free reading experience", included: false },
      { text: "Early access to new features", included: false },
    ],
    cta: "Current plan",
  },
  {
    name: "Premium",
    price: "$5",
    period: "per month",
    description: "Unlock everything Prisma Press has to offer.",
    features: [
      { text: "Access to all public articles", included: true },
      { text: "Comment on articles", included: true },
      { text: "Weekly newsletter digest", included: true },
      { text: "Premium-only stories", included: true },
      { text: "Ad-free reading experience", included: true },
      { text: "Early access to new features", included: true },
    ],
    cta: "Upgrade to Premium",
    highlighted: true,
  },
];

const STATUS_BADGE: Record<SubscriptionStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  ACTIVE: { label: "Active", variant: "default" },
  CANCELED: { label: "Canceled", variant: "secondary" },
  EXPIRED: { label: "Expired", variant: "destructive" },
};

type SubscriptionPageProps = {
  /** The authenticated user's id, or null if not signed in. */
  userId: string | null;
  /** Mock subscription for the current user, or null if none. */
  subscription: MockSubscription | null;
};

/**
 * Subscription / pricing page.
 *
 * Shows pricing tiers for all visitors. Authenticated users with an active
 * subscription see a management card (mirrors `GET /api/subscription/status`
 * and `POST /api/subscription/cancel`). Checkout is simulated.
 */
export function SubscriptionPage({ userId, subscription }: SubscriptionPageProps) {
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [canceled, setCanceled] = useState(false);

  const hasActiveSub =
    subscription !== null &&
    subscription.status === "ACTIVE" &&
    !canceled;

  async function handleCheckout() {
    setCheckoutLoading(true);
    // Simulate POST /api/subscription/create-checkout
    await new Promise((r) => setTimeout(r, 1000));
    setCheckoutLoading(false);
    // In a real app this would redirect to the returned Stripe URL
  }

  async function handleCancel() {
    setCancelLoading(true);
    // Simulate POST /api/subscription/cancel
    await new Promise((r) => setTimeout(r, 800));
    setCancelLoading(false);
    setCanceled(true);
  }

  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-muted/50 to-background">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <Badge variant="outline" className="mb-5 gap-1.5">
            <Sparkles className="size-3.5" />
            Prisma Press Premium
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Support independent journalism
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            Unlock premium stories, enjoy an ad-free experience, and help us
            keep quality tech reporting accessible to everyone.
          </p>
        </div>
      </section>

      {/* Pricing tiers */}
      <section className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-3xl gap-6 md:grid-cols-2">
          {PLANS.map((plan) => {
            const isCurrent =
              plan.name === "Premium" && hasActiveSub
                ? true
                : plan.name === "Free" && !hasActiveSub
                  ? true
                  : false;

            return (
              <Card
                key={plan.name}
                className={
                  plan.highlighted
                    ? "relative border-primary shadow-lg md:scale-[1.02]"
                    : ""
                }
              >
                {plan.highlighted && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 gap-1">
                    <Crown className="size-3" />
                    Most popular
                  </Badge>
                )}
                <CardHeader>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-sm text-muted-foreground">
                      {plan.period}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li
                        key={feature.text}
                        className="flex items-center gap-3 text-sm"
                      >
                        {feature.included ? (
                          <Check className="size-4 shrink-0 text-emerald-500" />
                        ) : (
                          <X className="size-4 shrink-0 text-muted-foreground/40" />
                        )}
                        <span
                          className={
                            feature.included
                              ? ""
                              : "text-muted-foreground/60"
                          }
                        >
                          {feature.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Separator />
                  {isCurrent ? (
                    <Button disabled className="w-full gap-1.5">
                      <Check className="size-4" />
                      Current plan
                    </Button>
                  ) : plan.name === "Premium" ? (
                    <Button
                      onClick={handleCheckout}
                      disabled={checkoutLoading || !userId}
                      className="w-full gap-1.5"
                    >
                      {checkoutLoading ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <CreditCard className="size-4" />
                      )}
                      {checkoutLoading ? "Redirecting…" : plan.cta}
                    </Button>
                  ) : (
                    <Button
                      nativeButton={false}
                      render={<Link href="/news" />}
                      variant="outline"
                      className="w-full"
                    >
                      Start reading
                    </Button>
                  )}
                  {!userId && plan.name === "Premium" && (
                    <p className="text-center text-xs text-muted-foreground">
                      <Link
                        href="/login"
                        className="font-medium text-primary hover:underline"
                      >
                        Sign in
                      </Link>{" "}
                      to subscribe
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Manage subscription (authenticated users only) */}
      {userId && (
        <section className="mx-auto w-full max-w-3xl px-4 pb-16 sm:px-6 lg:px-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="size-5" />
                Manage subscription
              </CardTitle>
              <CardDescription>
                View your current plan and billing details.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasActiveSub && subscription ? (
                <>
                  <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                        <Crown className="size-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold">Premium plan</p>
                        <p className="text-sm text-muted-foreground">
                          Your subscription is active
                        </p>
                      </div>
                    </div>
                    <Badge {...STATUS_BADGE[canceled ? "CANCELED" : subscription.status]}>
                      {STATUS_BADGE[canceled ? "CANCELED" : subscription.status].label}
                    </Badge>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1">
                      <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CalendarDays className="size-3.5" />
                        Current period ends
                      </p>
                      <p className="text-sm font-medium">
                        {formatDate(subscription.currentPlanEnd)}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CreditCard className="size-3.5" />
                        Billing
                      </p>
                      <p className="text-sm font-medium">
                        $5.00 / month · Stripe
                      </p>
                    </div>
                  </div>

                  {canceled ? (
                    <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
                      <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-500" />
                      <div className="space-y-1">
                        <p className="text-sm font-medium">
                          Subscription canceled
                        </p>
                        <p className="text-sm text-muted-foreground">
                          You{"'"}ll keep access until{" "}
                          {formatDate(subscription.currentPlanEnd)}, after
                          which your plan will expire.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <Separator />
                  )}

                  {!canceled && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-muted-foreground">
                        Cancel anytime — no questions asked.
                      </p>
                      <Button
                        variant="outline"
                        onClick={handleCancel}
                        disabled={cancelLoading}
                        className="gap-1.5"
                      >
                        {cancelLoading ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <X className="size-4" />
                        )}
                        Cancel subscription
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center gap-4 py-8 text-center">
                  <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                    <CreditCard className="size-6 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium">No active subscription</p>
                    <p className="text-sm text-muted-foreground">
                      You{"'"}re on the Free plan. Upgrade to unlock premium
                      content.
                    </p>
                  </div>
                  <Button
                    onClick={handleCheckout}
                    disabled={checkoutLoading}
                    className="gap-1.5"
                  >
                    {checkoutLoading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Crown className="size-4" />
                    )}
                    {checkoutLoading ? "Redirecting…" : "Upgrade to Premium"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      )}

      {/* FAQ */}
      <section className="border-t border-border bg-muted/30">
        <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-center text-2xl font-bold tracking-tight">
            Frequently asked questions
          </h2>
          <div className="space-y-6">
            {[
              {
                q: "Can I cancel anytime?",
                a: "Yes. Cancel your subscription at any time and you'll keep access until the end of your current billing period. No fees or questions asked.",
              },
              {
                q: "What payment methods do you accept?",
                a: "We accept all major credit and debit cards through Stripe. Your payment information is securely processed and never stored on our servers.",
              },
              {
                q: "What happens to my comments and posts?",
                a: "Your content remains yours. If you cancel, you keep your account and all your posts and comments — you simply lose access to premium-only stories.",
              },
            ].map((faq) => (
              <div key={faq.q} className="space-y-2">
                <h3 className="font-semibold">{faq.q}</h3>
                <p className="text-sm text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
