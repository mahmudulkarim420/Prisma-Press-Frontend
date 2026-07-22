import { redirect } from "next/navigation";
import {
  ShieldCheck,
  Users,
  FileText,
  Eye,
  MessageSquare,
  CheckCircle2,
  XCircle,
  TrendingUp,
} from "lucide-react";

import { verifySession } from "@/lib/auth-dal";
import { getDashboardPathForRole, hasMinimumRole, getInitials } from "@/lib/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  mockPostStats,
  mockAuthors,
  mockPosts,
  getCommentsForModeration,
  formatDate,
  type ActiveStatus,
  type Role,
} from "@/lib/mock-data";
import { ModerationQueue } from "./_components/moderation-queue";

const ROLE_BADGE: Record<Role, { label: string; variant: "default" | "secondary" | "outline" }> = {
  ADMIN: { label: "Admin", variant: "default" },
  USER: { label: "User", variant: "secondary" },
};

const ACTIVE_BADGE: Record<ActiveStatus, { label: string; variant: "default" | "outline" }> = {
  ACTIVE: { label: "Active", variant: "default" },
  INACTIVE: { label: "Inactive", variant: "outline" },
};

/** Admin-only dashboard. Authoritative role guard — anyone below `admin` is redirected to their own dashboard. */
export default async function AdminDashboardPage() {
  const session = await verifySession();

  if (!session || !hasMinimumRole(session.user.role, "admin")) {
    redirect(getDashboardPathForRole(session?.user.role));
  }

  const { user } = session;

  const stats = [
    {
      title: "Total Posts",
      value: mockPostStats.totalPosts.toLocaleString(),
      hint: `${mockPostStats.totalPublishedPosts} published · ${mockPostStats.totalDraftPosts} draft`,
      icon: FileText,
    },
    {
      title: "Total Views",
      value: mockPostStats.totalPostViews.toLocaleString(),
      hint: "across all articles",
      icon: Eye,
    },
    {
      title: "Total Comments",
      value: mockPostStats.totalComments.toLocaleString(),
      hint: `${mockPostStats.totalApprovedComments} approved · ${mockPostStats.totalRejectedComments} rejected`,
      icon: MessageSquare,
    },
    {
      title: "Registered Users",
      value: mockAuthors.length.toLocaleString(),
      hint: `${mockAuthors.filter((u) => u.activeStatus === "ACTIVE").length} active`,
      icon: Users,
    },
  ];

  const moderationComments = getCommentsForModeration();
  const recentPosts = [...mockPosts]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <ShieldCheck className="size-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Signed in as {user.email} · administrative overview.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <stat.icon className="size-5" />
                </div>
                <CardTitle className="text-base">{stat.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Post status breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="size-5 text-muted-foreground" />
            Content overview
          </CardTitle>
          <CardDescription>
            Breakdown of post and comment status across the platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center gap-3 rounded-lg border p-4">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileText className="size-5" />
              </div>
              <div>
                <p className="text-xl font-semibold">
                  {mockPostStats.totalPublishedPosts}
                </p>
                <p className="text-xs text-muted-foreground">Published</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-4">
              <div className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <FileText className="size-5" />
              </div>
              <div>
                <p className="text-xl font-semibold">
                  {mockPostStats.totalDraftPosts}
                </p>
                <p className="text-xs text-muted-foreground">Drafts</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-4">
              <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                <CheckCircle2 className="size-5" />
              </div>
              <div>
                <p className="text-xl font-semibold">
                  {mockPostStats.totalApprovedComments}
                </p>
                <p className="text-xs text-muted-foreground">Approved comments</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border p-4">
              <div className="flex size-9 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                <XCircle className="size-5" />
              </div>
              <div>
                <p className="text-xl font-semibold">
                  {mockPostStats.totalRejectedComments}
                </p>
                <p className="text-xs text-muted-foreground">Rejected comments</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Moderation queue */}
        <ModerationQueue comments={moderationComments} />

        {/* User management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="size-5 text-muted-foreground" />
              User management
            </CardTitle>
            <CardDescription>
              Registered users and their access level.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">User</TableHead>
                  <TableHead className="hidden sm:table-cell">Role</TableHead>
                  <TableHead className="hidden md:table-cell">Status</TableHead>
                  <TableHead className="hidden lg:table-cell">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockAuthors.map((u) => {
                  const roleBadge = ROLE_BADGE[u.role];
                  const activeBadge = ACTIVE_BADGE[u.activeStatus];
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-3">
                          <Avatar size="sm" className="shrink-0">
                            <AvatarFallback className="text-xs">
                              {getInitials(u.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {u.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {u.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge variant={roleBadge.variant}>
                          {roleBadge.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge variant={activeBadge.variant}>
                          {activeBadge.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                        {formatDate(u.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Recent posts across platform */}
      <Card>
        <CardHeader>
          <CardTitle>Recent posts</CardTitle>
          <CardDescription>
            The latest articles published across the platform.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          {recentPosts.map((post, i) => (
            <div key={post.id}>
              <div className="flex items-center gap-3 px-2 py-3">
                <Avatar size="sm" className="shrink-0">
                  <AvatarFallback className="text-xs">
                    {getInitials(post.author.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{post.title}</p>
                  <p className="text-xs text-muted-foreground">
                    by {post.author.name} · {formatDate(post.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="size-3" />
                    {post.views.toLocaleString()}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="size-3" />
                    {post._count.comments}
                  </span>
                </div>
              </div>
              {i < recentPosts.length - 1 && <Separator />}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
