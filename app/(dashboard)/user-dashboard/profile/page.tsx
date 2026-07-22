import { Mail, Shield, User as UserIcon, CalendarDays } from "lucide-react";

import { verifySession } from "@/lib/auth-dal";
import { getInitials } from "@/lib/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { ProfileEditForm } from "./_components/profile-edit-form";

/** Dynamic profile page. Reads the verified session via the DAL; the layout already guarantees auth, so the fallback is defense in depth. */
export default async function ProfilePage() {
  const session = await verifySession();

  if (!session) {
    return (
      <Card className="mx-auto max-w-md">
        <CardHeader>
          <CardTitle>Profile unavailable</CardTitle>
          <CardDescription>
            We couldn{"'"}t verify your session. Please sign in again.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const { user } = session;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Your account information and settings.
        </p>
      </div>

      {/* Identity card */}
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Your personal account details.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar size="lg" className="border">
            <AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1">
            <span className="text-xl font-semibold">{user.name}</span>
            <span className="text-sm text-muted-foreground">{user.email}</span>
            <span className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              <Shield className="size-3" />
              {user.role}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Editable form */}
      <ProfileEditForm user={user} />

      {/* Read-only details grid */}
      <Card>
        <CardHeader>
          <CardTitle>Account details</CardTitle>
          <CardDescription>
            Read-only information tied to your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <UserIcon className="size-3.5" />
              Name
            </p>
            <p className="text-sm font-medium">{user.name}</p>
          </div>
          <Separator className="sm:hidden" />
          <div className="space-y-1">
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Mail className="size-3.5" />
              Email
            </p>
            <p className="text-sm font-medium">{user.email}</p>
          </div>
          <Separator className="sm:hidden" />
          <div className="space-y-1">
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Shield className="size-3.5" />
              Role
            </p>
            <Badge variant="secondary" className="capitalize">
              {user.role}
            </Badge>
          </div>
          <Separator className="sm:hidden" />
          <div className="space-y-1">
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarDays className="size-3.5" />
              User ID
            </p>
            <p className="truncate text-sm font-medium text-muted-foreground">
              {user.id}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
