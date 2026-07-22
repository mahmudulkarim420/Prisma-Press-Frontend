import Link from "next/link";
import { XCircle, ArrowLeft, CreditCard } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/**
 * Stripe checkout cancel callback.
 *
 * The user abandoned the Stripe checkout flow. This page reassures them
 * that no charge was made and offers paths back to pricing or the news feed.
 */
export default function SubscriptionCancelPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <Card className="mx-auto w-full max-w-md text-center">
        <CardHeader className="items-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-muted">
            <XCircle className="size-8 text-muted-foreground" />
          </div>
          <CardTitle className="mt-4">Checkout canceled</CardTitle>
          <CardDescription>
            No worries — your payment wasn{"'"}t processed and you
            haven{"'"}t been charged. You{"'"}re still on the Free plan.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            You can try again anytime, or continue reading our free public
            stories.
          </p>
          <div className="flex flex-col gap-2">
            <Button
              nativeButton={false}
              render={<Link href="/subscription" />}
              className="w-full gap-1.5"
            >
              <CreditCard className="size-4" />
              Back to pricing
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/news" />}
              variant="outline"
              className="w-full gap-1.5"
            >
              <ArrowLeft className="size-4" />
              Continue reading
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
