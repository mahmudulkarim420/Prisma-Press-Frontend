import { Settings as SettingsIcon } from "lucide-react";

import { verifySession } from "@/lib/auth-dal";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { SettingsForm } from "./_components/settings-form";

/** Settings page. The layout already guarantees auth; the fallback is defense in depth. */
export default async function SettingsPage() {
  const session = await verifySession();

  if (!session) {
    return (
      <Card className="mx-auto max-w-md">
        <CardHeader>
          <CardTitle>Settings unavailable</CardTitle>
          <CardDescription>
            We couldn{"'"}t verify your session. Please sign in again.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <SettingsIcon className="size-6" />
          Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your notification, display, and account preferences.
        </p>
      </div>

      <SettingsForm />
    </div>
  );
}
