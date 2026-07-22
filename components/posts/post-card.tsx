import Link from "next/link";
import { Eye, MessageSquare, Clock, Crown } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import { formatDate, readingTime, type MockPost } from "@/lib/mock-data";
import { getInitials } from "@/lib/auth";

/**
 * A reusable post card for grids and lists.
 *
 * Server Component — no client interactivity. Links to the post detail page.
 * The `featured` variant uses a larger image-forward layout suitable for the
 * home hero strip; the default variant is a compact card for grids.
 */
export function PostCard({
  post,
  variant = "default",
}: {
  post: MockPost;
  variant?: "default" | "featured" | "compact";
}) {
  const href = `/news/${post.id}`;
  const authorInitials = getInitials(post.author.name);
  const minutes = readingTime(post.content);

  if (variant === "featured") {
    return (
      <Card className="group/card overflow-hidden p-0">
        <Link href={href} className="block">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
            {post.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={post.thumbnail}
                alt={post.title}
                className="size-full object-cover transition-transform duration-500 group-hover/card:scale-105"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <Clock className="size-10" />
              </div>
            )}
            {post.isFeatured && (
              <Badge className="absolute left-3 top-3">Featured</Badge>
            )}
            {post.isPremium && (
              <Badge
                variant="secondary"
                className="absolute right-3 top-3 gap-1 bg-amber-500/15 text-amber-700 dark:text-amber-400"
              >
                <Crown className="size-3" />
                Premium
              </Badge>
            )}
          </div>
        </Link>
        <div className="space-y-3 p-5">
          <div className="flex flex-wrap items-center gap-2">
            {post.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="outline" className="font-normal">
                {tag}
              </Badge>
            ))}
          </div>
          <Link href={href}>
            <h3 className="line-clamp-2 text-lg font-semibold leading-snug tracking-tight transition-colors group-hover/card:text-primary">
              {post.title}
            </h3>
          </Link>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {post.content}
          </p>
          <PostMeta
            post={post}
            authorInitials={authorInitials}
            minutes={minutes}
          />
        </div>
      </Card>
    );
  }

  if (variant === "compact") {
    return (
      <Card className="group/card overflow-hidden p-0">
        <Link href={href} className="flex gap-4 p-4">
          <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
            {post.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={post.thumbnail}
                alt={post.title}
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <Clock className="size-5" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {post.tags.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="outline" className="font-normal">
                  {tag}
                </Badge>
              ))}
            </div>
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug transition-colors group-hover/card:text-primary">
              {post.title}
            </h3>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>{formatDate(post.createdAt)}</span>
              <span className="inline-flex items-center gap-1">
                <Eye className="size-3" />
                {post.views.toLocaleString()}
              </span>
            </div>
          </div>
        </Link>
      </Card>
    );
  }

  // default
  return (
    <Card className="group/card flex flex-col overflow-hidden p-0">
      <Link href={href} className="block">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
          {post.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.thumbnail}
              alt={post.title}
              className="size-full object-cover transition-transform duration-500 group-hover/card:scale-105"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <Clock className="size-8" />
            </div>
          )}
          {post.isFeatured && (
            <Badge className="absolute left-3 top-3">Featured</Badge>
          )}
          {post.isPremium && (
            <Badge
              variant="secondary"
              className="absolute right-3 top-3 gap-1 bg-amber-500/15 text-amber-700 dark:text-amber-400"
            >
              <Crown className="size-3" />
              Premium
            </Badge>
          )}
        </div>
      </Link>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          {post.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="outline" className="font-normal">
              {tag}
            </Badge>
          ))}
        </div>
        <Link href={href}>
          <CardTitle className="line-clamp-2 text-lg transition-colors group-hover/card:text-primary">
            {post.title}
          </CardTitle>
        </Link>
        <CardDescription className="line-clamp-2">
          {post.content}
        </CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <PostMeta post={post} authorInitials={authorInitials} minutes={minutes} />
      </CardContent>
    </Card>
  );
}

/** Shared author + stats row used by all variants. */
function PostMeta({
  post,
  authorInitials,
  minutes,
}: {
  post: MockPost;
  authorInitials: string;
  minutes: number;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <Avatar size="sm">
          <AvatarFallback className="text-xs">{authorInitials}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium">{post.author.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatDate(post.createdAt)}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3" />
          {minutes} min
        </span>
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
  );
}
