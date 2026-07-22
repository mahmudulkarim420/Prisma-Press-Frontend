import Link from "next/link";
import { redirect } from "next/navigation";
import {
  PenTool,
  FileText,
  TrendingUp,
  Eye,
  MessageSquare,
  Plus,
  ArrowRight,
  Clock,
  Pencil,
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

import {
  getPostsByAuthor,
  getCommentsByAuthor,
  formatDate,
  timeAgo,
  type PostStatus,
} from "@/lib/mock-data";

const STATUS_BADGE: Record<PostStatus, { label: string; variant: "default" | "secondary" | "outline" }> = {
  PUBLISHED: { label: "Published", variant: "default" },
  DRAFT: { label: "Draft", variant: "secondary" },
  ARCHIVED: { label: "Archived", variant: "outline" },
};

/** Author dashboard — accessible to `author` and `admin` (admins are more privileged). Authoritative role guard via `hasMinimumRole(..., "author")`. */
export default async function AuthorDashboardPage() {
  const session = await verifySession();

  if (!session || !hasMinimumRole(session.user.role, "author")) {
    redirect(getDashboardPathForRole(session?.user.role));
  }

  const { user } = session;

  // Use the verified user's id; fall back to a known author for mock display.
  const authorId = getPostsByAuthor(user.id).length ? user.id : "u-002";
  const posts = getPostsByAuthor(authorId);
  const comments = getCommentsByAuthor(authorId);

  const published = posts.filter((p) => p.status === "PUBLISHED");
  const drafts = posts.filter((p) => p.status === "DRAFT");
  const totalViews = posts.reduce((sum, p) => sum + p.views, 0);
  const totalComments = posts.reduce((sum, p) => sum + p._count.comments, 0);

  const recentPosts = [...posts]
    .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
    .slice(0, 5);
  const recentComments = comments.slice(0, 4);

  const stats = [
    {
      title: "My Posts",
      value: posts.length,
      hint: `${published.length} published · ${drafts.length} draft${drafts.length === 1 ? "" : "s"}`,
      icon: FileText,
    },
    {
      title: "Total Views",
      value: totalViews.toLocaleString(),
      hint: `across ${published.length} published article${published.length === 1 ? "" : "s"}`,
      icon: TrendingUp,
    },
    {
      title: "Comments",
      value: totalComments,
      hint: `${comments.length} on your articles`,
      icon: MessageSquare,
    },
    {
      title: "Avg. Views / Post",
      value: published.length
        ? Math.round(totalViews / published.length).toLocaleString()
        : "0",
      hint: "engagement per article",
      icon: Eye,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <PenTool className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Author Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">
              Signed in as {user.email} · write and manage your content.
            </p>
          </div>
        </div>
        <Button nativeButton={false} render={<Link href="/user-dashboard/posts/new" />}>
          <Plus className="size-4" />
          New post
        </Button>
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

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent posts */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent posts</CardTitle>
                <CardDescription>
                  Your latest articles and drafts.
                </CardDescription>
              </div>
              <Button
                nativeButton={false}
                render={<Link href="/user-dashboard/my-posts" />}
                variant="ghost"
                size="sm"
              >
                View all
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            {recentPosts.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                You haven't written any posts yet.
              </p>
            ) : (
              recentPosts.map((post) => {
                const badge = STATUS_BADGE[post.status];
                return (
                  <div key={post.id}>
                    <Link
                      href={`/news/${post.id}`}
                      className="flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-accent"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {post.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant={badge.variant} className="font-normal">
                            {badge.label}
                          </Badge>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3" />
                            {formatDate(post.updatedAt)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Eye className="size-3" />
                            {post.views.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <Pencil className="size-4 shrink-0 text-muted-foreground" />
                    </Link>
                    <Separator className="last:hidden" />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Recent comments */}
        <Card>
          <CardHeader>
            <CardTitle>Recent comments</CardTitle>
            <CardDescription>On your articles.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            {recentComments.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No comments yet.
              </p>
            ) : (
              recentComments.map((comment, i) => (
                <div key={comment.id}>
                  <div className="flex gap-3 px-2 py-3">
                    <Avatar size="sm" className="mt-0.5 shrink-0">
                      <AvatarFallback className="text-xs">
                        {getInitials(comment.author?.name ?? "?")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-xs font-medium">
                          {comment.author?.name ?? "Unknown"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {timeAgo(comment.createdAt)}
                        </span>
                      </div>
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                  {i < recentComments.length - 1 && <Separator />}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick actions</CardTitle>
          <CardDescription>
            Jump straight into writing or managing your content.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button nativeButton={false} render={<Link href="/user-dashboard/posts/new" />}>
            <Plus className="size-4" />
            Create a post
          </Button>
          <Button
            nativeButton={false}
            render={<Link href="/user-dashboard/my-posts" />}
            variant="outline"
          >
            <FileText className="size-4" />
            Manage my posts
          </Button>
          <Button
            nativeButton={false}
            render={<Link href="/user-dashboard/profile" />}
            variant="outline"
          >
            <PenTool className="size-4" />
            Edit profile
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
