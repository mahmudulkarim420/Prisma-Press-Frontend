"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  Crown,
  Sparkles,
  ArrowRight,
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

/**
 * Stripe checkout success callback.
 *
 * Per the API docs, the subscription record is only created when Stripe
 * confirms payment via webhook — not immediately after checkout. This page
 * simulates polling `GET /api/subscription/status` until it returns a
 * non-null result, then shows a confirmation screen.
 */
export default function SubscriptionSuccessPage() {
  const [polling, setPolling] = useState(true);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    // Simulate polling GET /api/subscription/status with a short delay
    const timer = setTimeout(() => {
      setPolling(false);
      setConfirmed(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <Card className="mx-auto w-full max-w-md text-center">
        <CardHeader className="items-center">
          {polling ? (
            <>
              <div className="flex size-16 items-center justify-center rounded-full bg-primary/10">
                <Loader2 className="size-8 animate-spin text-primary" />
              </div>
              <CardTitle className="mt-4">Confirming your subscription…</CardTitle>
              <CardDescription>
                We{"'"}re verifying your payment with Stripe. This usually
                takes a few seconds.
              </CardDescription>
            </>
          ) : confirmed ? (
            <>
              <div className="flex size-16 items-center justify-center rounded-full bg-emerald-500/10">
                <CheckCircle2 className="size-8 text-emerald-500" />
              </div>
              <CardTitle className="mt-4">Welcome to Premium!</CardTitle>
              <CardDescription>
                Your subscription is now active. Enjoy unlimited access to
                every story on Prisma Press.
              </CardDescription>
            </>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4">
          {polling ? (
            <p className="text-sm text-muted-foreground">
              Please don{"'"}t close this window while we process your
              payment.
            </p>
          ) : (
            <>
              <Badge variant="secondary" className="gap-1.5">
                <Crown className="size-3.5" />
                Premium plan · $5/month
              </Badge>
              <div className="flex flex-col gap-2">
                <Button
                  nativeButton={false}
                  render={<Link href="/news" />}
                  className="w-full gap-1.5"
                >
                  <Sparkles className="size-4" />
                  Start reading premium stories
                </Button>
                <Button
                  nativeButton={false}
                  render={<Link href="/user-dashboard" />}
                  variant="outline"
                  className="w-full gap-1.5"
                >
                  Go to dashboard
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
