import { verifySession } from "@/lib/auth-dal";
import { mockSubscription } from "@/lib/mock-data";

import { SubscriptionPage } from "./_components/subscription-page";

/** Public pricing page. Authenticated users also see a manage-subscription card. */
export default async function SubscriptionRoutePage() {
  const session = await verifySession();
  const userId = session?.user.id ?? null;

  // Show the mock subscription only if the logged-in user is the subscriber
  const subscription =
    userId && mockSubscription.userId === userId ? mockSubscription : null;

  return <SubscriptionPage userId={userId} subscription={subscription} />;
}
