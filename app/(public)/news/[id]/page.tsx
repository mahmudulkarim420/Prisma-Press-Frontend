import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Crown,
  Eye,
  MessageSquare,
  Share2,
  Bookmark,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

import { PostCard } from "@/components/posts/post-card";
import { CommentSection } from "./_components/comment-section";
import { PremiumPaywall } from "./_components/premium-paywall";

import { getInitials } from "@/lib/auth";
import { verifySession } from "@/lib/auth-dal";
import {
  getPostById,
  getPublishedPosts,
  formatDate,
  readingTime,
  mockSubscription,
} from "@/lib/mock-data";

export function generateStaticParams() {
  return getPublishedPosts().map((post) => ({ id: post.id }));
}

export default async function NewsDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = getPostById(id);

  if (!post || post.status !== "PUBLISHED") {
    notFound();
  }

  const minutes = readingTime(post.content);
  const authorInitials = getInitials(post.author.name);

  // Related posts: same tag, exclude current, take 3
  const related = getPublishedPosts()
    .filter(
      (p) =>
        p.id !== post.id && p.tags.some((t) => post.tags.includes(t))
    )
    .slice(0, 3);

  // Premium access check (mirrors GET /api/subscription/status flow):
  // non-premium posts are always readable; premium posts require an
  // active subscription belonging to the current user.
  const session = await verifySession();
  const hasAccess =
    !post.isPremium ||
    (session !== null &&
      mockSubscription.userId === session.user.id &&
      mockSubscription.status === "ACTIVE");

  return (
    <main className="flex-1">
      <article>
        {/* Hero / header */}
        <header className="border-b border-border bg-muted/30">
          <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
            <Button
              nativeButton={false}
              render={<Link href="/news" />}
              variant="ghost"
              size="sm"
              className="mb-6 -ml-2 text-muted-foreground"
            >
              <ArrowLeft className="size-4" />
              All articles
            </Button>

            <div className="flex flex-wrap items-center gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="font-normal">
                  #{tag}
                </Badge>
              ))}
            </div>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {post.title}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3">
                <Avatar size="sm">
                  <AvatarFallback className="text-xs">
                    {authorInitials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{post.author.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(post.createdAt)}
                  </p>
                </div>
              </div>
              <Separator orientation="vertical" className="hidden h-8 sm:block" />
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" />
                  {minutes} min read
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="size-3.5" />
                  {post.views.toLocaleString()} views
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="size-3.5" />
                  {post._count.comments} comments
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Cover image */}
        {post.thumbnail && (
          <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="-mt-6 overflow-hidden rounded-xl border bg-muted shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.thumbnail}
                alt={post.title}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          </div>
        )}

        {/* Body + sidebar */}
        <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[1fr_280px]">
            {/* Article body */}
            <div className="min-w-0 space-y-8">
              {post.isPremium && (
                <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-700 dark:text-amber-400">
                  <Crown className="size-4 shrink-0" />
                  <span>
                    This is a premium article. Subscribers get full access to
                    every piece on Prisma Press.
                  </span>
                </div>
              )}

              <PremiumPaywall
                hasAccess={hasAccess}
                preview={post.content}
                isLoggedIn={session !== null}
              >
                <div className="prose prose-neutral max-w-none dark:prose-invert">
                  <p className="text-lg leading-relaxed text-foreground/90 first-letter:float-left first-letter:mr-3 first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.8] first-letter:text-primary">
                    {post.content}
                  </p>
                  {/* Expand the article body with a few more paragraphs for visual depth */}
                  <p className="leading-relaxed text-muted-foreground">
                    The patterns we describe here are drawn from real
                    production systems. They've been refined over months of
                    usage, debugging, and the occasional late-night incident
                    review. Our goal is to give you the context behind the
                    decisions, not just the code.
                  </p>
                  <p className="leading-relaxed text-muted-foreground">
                    We start from first principles, then move into the trade-offs
                    that matter in practice: performance, maintainability, and
                    the cognitive load on the team that has to live with the
                    result. Where there's a &ldquo;right&rdquo; answer and a
                    &ldquo;pragmatic&rdquo; one, we show both.
                  </p>
                  <blockquote className="border-l-4 border-primary pl-4 italic text-foreground/80">
                    &ldquo;The best architecture is the one that lets you change
                    your mind later without rewriting everything.&rdquo;
                  </blockquote>
                  <p className="leading-relaxed text-muted-foreground">
                    Throughout the piece you'll find inline examples and
                    notes on the edge cases that don't make it into the
                    docs. If you spot something that doesn't match your
                    experience, we'd love to hear about it in the comments.
                  </p>
                </div>
              </PremiumPaywall>

              {/* Action bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
                <div className="flex flex-wrap items-center gap-2">
                  {post.tags.map((tag) => (
                    <Link key={tag} href="/news">
                      <Badge variant="outline" className="font-normal">
                        #{tag}
                      </Badge>
                    </Link>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Bookmark className="size-4" />
                    Save
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Share2 className="size-4" />
                    Share
                  </Button>
                </div>
              </div>

              {/* Author card */}
              <Card>
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-5">
                  <Avatar size="lg" className="border">
                    <AvatarFallback>{authorInitials}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Written by
                    </p>
                    <p className="text-lg font-semibold">{post.author.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {post.author.email}
                    </p>
                  </div>
                  <Button
                    nativeButton={false}
                    render={<Link href="/news" />}
                    variant="outline"
                    size="sm"
                  >
                    More from this author
                  </Button>
                </CardContent>
              </Card>

              {/* Comments */}
              <CommentSection
                postId={post.id}
                initialComments={post.comments}
                isPremium={post.isPremium}
              />
            </div>

            {/* Sidebar */}
            <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Article details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Published</span>
                    <span className="font-medium">
                      {formatDate(post.createdAt)}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Updated</span>
                    <span className="font-medium">
                      {formatDate(post.updatedAt)}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Reading time</span>
                    <span className="font-medium">{minutes} min</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Views</span>
                    <span className="font-medium">
                      {post.views.toLocaleString()}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Featured</span>
                    <span className="font-medium">
                      {post.isFeatured ? "Yes" : "No"}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {related.length > 0 && (
                <div className="space-y-3">
                  <h3 className="px-1 text-sm font-semibold">Related reading</h3>
                  <div className="space-y-3">
                    {related.map((p) => (
                      <PostCard key={p.id} post={p} variant="compact" />
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </article>
    </main>
  );
}
