import Link from "next/link";
import {
  FileText,
  LayoutDashboard,
  Newspaper,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";

import { verifySession } from "@/lib/auth-dal";
import {
  getDashboardPathForRole,
  getInitials,
  hasMinimumRole,
  type Role,
} from "@/lib/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

/** Quick links for the user dashboard. Higher-privileged roles also see a shortcut to their own console. */
type QuickLink = {
  title: string;
  description: string;
  href: string;
  icon: typeof User;
};

function getQuickLinksForRole(role: Role): QuickLink[] {
  const base: QuickLink[] = [
    {
      title: "Profile",
      description: "View and manage your account details.",
      href: "/user-dashboard/profile",
      icon: User,
    },
    {
      title: "My Posts",
      description: "Browse and manage the posts you have created.",
      href: "/user-dashboard/my-posts",
      icon: FileText,
    },
    {
      title: "Settings",
      description: "Configure your preferences and security options.",
      href: "/user-dashboard/settings",
      icon: Settings,
    },
  ];

  // Authors and admins get a shortcut to the author console.
  if (hasMinimumRole(role, "author")) {
    base.unshift({
      title: "Author Console",
      description: "Write, edit, and publish articles.",
      href: "/author-dashboard",
      icon: Newspaper,
    });
  }

  // Admins additionally get a shortcut to the admin console.
  if (hasMinimumRole(role, "admin")) {
    base.unshift({
      title: "Admin Console",
      description: "Manage users, content, and platform settings.",
      href: "/admin-dashboard",
      icon: ShieldCheck,
    });
  }

  return base;
}

/** Dynamic welcome page — greets the user by name and surfaces role-aware quick links via the DAL. */
export default async function UserDashboardPage() {
  const session = await verifySession();

  if (!session) {
    return (
      <Card className="mx-auto max-w-md">
        <CardHeader>
          <CardTitle>Dashboard unavailable</CardTitle>
          <CardDescription>
            We couldn{"'"}t verify your session. Please sign in again.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const { user } = session;
  const quickLinks = getQuickLinksForRole(user.role);
  const roleDashboard = getDashboardPathForRole(user.role);

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <Card className="overflow-hidden">
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <Avatar size="lg" className="border">
            <AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold tracking-tight">
              Welcome back, {user.name.split(" ")[0]}!
            </h1>
            <p className="text-sm text-muted-foreground">
              Signed in as {user.email}
            </p>
            <span className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium capitalize text-primary">
              <ShieldCheck className="size-3" />
              {user.role}
            </span>
          </div>
          <div className="flex flex-col gap-2 sm:ml-auto sm:flex-row">
            {roleDashboard !== "/user-dashboard" && (
              <Button
                variant="default"
                nativeButton={false}
                render={
                  <Link href={roleDashboard}>
                    <LayoutDashboard className="size-4" />
                    Go to console
                  </Link>
                }
              />
            )}
            <Button
              variant="outline"
              nativeButton={false}
              render={
                <Link href="/user-dashboard/profile">
                  <User className="size-4" />
                  View profile
                </Link>
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Quick links */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Quick actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((item) => (
            <Card
              key={item.href}
              className="transition-colors hover:border-primary/50"
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <item.icon className="size-5" />
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                </div>
                <CardDescription className="mt-2">
                  {item.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<Link href={item.href} />}
                >
                  Open
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
