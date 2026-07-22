"use client";

import { useState } from "react";
import { Loader2, Check, Bell, Palette, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

type PrefKey =
  | "emailComments"
  | "emailReplies"
  | "emailNewsletter"
  | "emailProductUpdates"
  | "compactFeed"
  | "autoSaveDrafts";

const DEFAULTS: Record<PrefKey, boolean> = {
  emailComments: true,
  emailReplies: true,
  emailNewsletter: false,
  emailProductUpdates: true,
  compactFeed: false,
  autoSaveDrafts: true,
};

const NOTIFICATION_PREFS: {
  key: PrefKey;
  title: string;
  description: string;
}[] = [
  {
    key: "emailComments",
    title: "Comments on my posts",
    description: "Get an email when someone comments on your articles.",
  },
  {
    key: "emailReplies",
    title: "Replies to my comments",
    description: "Get an email when someone replies to your comments.",
  },
  {
    key: "emailNewsletter",
    title: "Weekly newsletter",
    description: "A digest of the best Prisma Press stories every Friday.",
  },
  {
    key: "emailProductUpdates",
    title: "Product updates",
    description: "Occasional emails about new features and improvements.",
  },
];

const DISPLAY_PREFS: {
  key: PrefKey;
  title: string;
  description: string;
}[] = [
  {
    key: "compactFeed",
    title: "Compact feed",
    description: "Show more articles per screen with a denser layout.",
  },
  {
    key: "autoSaveDrafts",
    title: "Auto-save drafts",
    description: "Automatically save your post drafts as you write.",
  },
];

/**
 * Interactive settings form. Notification and display preferences are
 * toggled with Switch components; saving is simulated with a short delay.
 */
export function SettingsForm() {
  const [prefs, setPrefs] = useState<Record<PrefKey, boolean>>(DEFAULTS);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function toggle(key: PrefKey) {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    // Simulate a network round-trip to persist preferences
    await new Promise((r) => setTimeout(r, 700));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Notification preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="size-4" />
            Notifications
          </CardTitle>
          <CardDescription>
            Choose what we email you about. You can change these anytime.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          {NOTIFICATION_PREFS.map((pref, i) => (
            <div key={pref.key}>
              {i > 0 && <Separator className="my-4" />}
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium leading-none">
                    {pref.title}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {pref.description}
                  </p>
                </div>
                <Switch
                  checked={prefs[pref.key]}
                  onCheckedChange={() => toggle(pref.key)}
                  aria-label={pref.title}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Display preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="size-4" />
            Display
          </CardTitle>
          <CardDescription>
            Personalize how Prisma Press looks and behaves for you.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          {DISPLAY_PREFS.map((pref, i) => (
            <div key={pref.key}>
              {i > 0 && <Separator className="my-4" />}
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium leading-none">
                    {pref.title}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {pref.description}
                  </p>
                </div>
                <Switch
                  checked={prefs[pref.key]}
                  onCheckedChange={() => toggle(pref.key)}
                  aria-label={pref.title}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <ShieldAlert className="size-4" />
            Danger zone
          </CardTitle>
          <CardDescription>
            Irreversible actions. Proceed with caution.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium">Delete account</p>
            <p className="text-sm text-muted-foreground">
              Permanently remove your account and all associated data.
            </p>
          </div>
          <Button type="button" variant="destructive" className="shrink-0">
            Delete account
          </Button>
        </CardContent>
      </Card>

      {/* Save bar */}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving…
            </>
          ) : (
            "Save changes"
          )}
        </Button>
        {saved && (
          <Badge
            variant="secondary"
            className="gap-1 text-emerald-600 dark:text-emerald-400"
          >
            <Check className="size-3" />
            Settings saved.
          </Badge>
        )}
      </div>
    </form>
  );
}
