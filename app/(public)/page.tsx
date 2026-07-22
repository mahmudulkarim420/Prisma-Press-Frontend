import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Crown,
  Eye,
  FileText,
  MessageSquare,
  Newspaper,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PostCard } from "@/components/posts/post-card";

import {
  formatDate,
  getFeaturedPosts,
  getPublishedPosts,
  mockPostStats,
  readingTime,
  type MockPost,
} from "@/lib/mock-data";
import { getInitials } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { verifySession } from "@/lib/auth-dal";

/**
 * Landing page.
 *
 * Sections: hero → featured story → featured grid → latest news →
 * platform stats → premium CTA. All data is sourced from the mock module;
 * no backend calls are made.
 */
export default async function Home() {
  const featured = getFeaturedPosts();
  const published = getPublishedPosts();
  const heroPost = featured[0] ?? published[0];
  const featuredGrid = featured.slice(1, 4);
  const latest = published.slice(0, 6);

  // Auth state drives conditional CTAs in the hero banner.
  const session = await verifySession();
  const isLoggedIn = session !== null;

  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-b from-muted/50 to-background">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="outline" className="mb-5 gap-1.5">
              <Sparkles className="size-3" />
              Independent tech journalism
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              The stories behind the code that runs the world.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-pretty text-muted-foreground">
              Prisma Press delivers in-depth reporting on databases, developer
              tooling, and the platforms engineers rely on every day — written
              by practitioners, not pundits.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                size="lg"
                nativeButton={false}
                render={
                  <Link href="/news">
                    Read the latest
                    <ArrowRight className="size-4" />
                  </Link>
                }
              />
              {!isLoggedIn && (
                <Button
                  size="lg"
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/register">Create an account</Link>}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Hero featured story */}
      {heroPost ? (
        <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <FeaturedStory post={heroPost} />
        </section>
      ) : null}

      {/* Featured grid */}
      {featuredGrid.length > 0 ? (
        <section className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Featured stories
              </h2>
              <p className="text-sm text-muted-foreground">
                Hand-picked by our editors.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={
                <Link href="/news">
                  View all
                  <ArrowRight className="size-4" />
                </Link>
              }
            />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredGrid.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      ) : null}

      <Separator className="mx-auto max-w-7xl" />

      {/* Latest news — bento grid */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Latest news</h2>
            <p className="text-sm text-muted-foreground">
              Fresh reporting, published as it happens.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={
              <Link href="/news">
                All news
                <ArrowRight className="size-4" />
              </Link>
            }
          />
        </div>

        {latest.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:auto-rows-[minmax(15rem,auto)] lg:grid-cols-4 lg:auto-rows-[minmax(17rem,auto)]">
            {/* Hero feature — 2×2 on sm+ */}
            {latest[0] ? (
              <BentoFeature
                post={latest[0]}
                className="sm:col-span-2 sm:row-span-2"
              />
            ) : null}

            {/* Tall card — 1×2 on lg */}
            {latest[1] ? (
              <BentoTall post={latest[1]} className="lg:row-span-2" />
            ) : null}

            {/* Compact cards — 1×1 */}
            {latest[2] ? <BentoCompact post={latest[2]} /> : null}
            {latest[3] ? <BentoCompact post={latest[3]} /> : null}
            {latest[4] ? <BentoCompact post={latest[4]} /> : null}
            {latest[5] ? (
              <BentoCompact
                post={latest[5]}
                className="sm:col-span-2 lg:col-span-1"
              />
            ) : null}

            {/* Platform stats — 2×1 on lg */}
            <Card className="sm:col-span-2 lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="size-4" />
                  By the numbers
                </CardTitle>
                <CardDescription>
                  A snapshot of the Prisma Press platform.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2">
                <Stat
                  icon={FileText}
                  label="Published"
                  value={mockPostStats.totalPublishedPosts.toLocaleString()}
                />
                <Stat
                  icon={Eye}
                  label="Total views"
                  value={mockPostStats.totalPostViews.toLocaleString()}
                />
                <Stat
                  icon={MessageSquare}
                  label="Comments"
                  value={mockPostStats.totalComments.toLocaleString()}
                />
                <Stat
                  icon={Newspaper}
                  label="Total posts"
                  value={mockPostStats.totalPosts.toLocaleString()}
                />
              </CardContent>
            </Card>

            {/* Popular tags — full width */}
            <Card className="sm:col-span-2 lg:col-span-4">
              <CardHeader>
                <CardTitle className="text-base">Popular tags</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {[
                    "typescript",
                    "prisma",
                    "orm",
                    "security",
                    "jwt",
                    "stripe",
                    "nextjs",
                    "zod",
                  ].map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="cursor-default"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null}
      </section>

      {/* Premium CTA */}
      <section className="border-t border-border bg-muted/30">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Card className="overflow-hidden border-0 bg-primary text-primary-foreground">
            <CardContent className="flex flex-col items-center gap-6 p-10 text-center sm:p-16">
              <Badge
                variant="secondary"
                className="gap-1 bg-primary-foreground/15 text-primary-foreground"
              >
                <Sparkles className="size-3" />
                Prisma Press Premium
              </Badge>
              <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                Unlock premium reporting and support independent journalism.
              </h2>
              <p className="max-w-xl text-primary-foreground/80">
                Premium members get access to exclusive deep dives, ad-free
                reading, and early access to every series we publish.
              </p>
              <Button
                size="lg"
                variant="secondary"
                nativeButton={false}
                render={<Link href="/subscription">Explore plans</Link>}
              />
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}

/** Large image-forward hero story with author byline. */
function FeaturedStory({ post }: { post: MockPost }) {
  const href = `/news/${post.id}`;
  return (
    <Card className="group/card overflow-hidden p-0">
      <div className="grid md:grid-cols-2">
        <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-muted md:aspect-auto">
          {post.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.thumbnail}
              alt={post.title}
              className="size-full object-cover transition-transform duration-500 group-hover/card:scale-105"
            />
          ) : null}
          <Badge className="absolute left-4 top-4">Featured</Badge>
        </Link>
        <div className="flex flex-col justify-center gap-4 p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-2">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="font-normal">
                {tag}
              </Badge>
            ))}
          </div>
          <Link href={href}>
            <h2 className="text-2xl font-bold tracking-tight text-balance transition-colors group-hover/card:text-primary sm:text-3xl">
              {post.title}
            </h2>
          </Link>
          <p className="line-clamp-3 text-muted-foreground">{post.content}</p>
          <div className="flex items-center gap-3">
            <Avatar size="sm">
              <AvatarFallback className="text-xs">
                {getInitials(post.author.name)}
              </AvatarFallback>
            </Avatar>
            <div className="text-sm">
              <p className="font-medium">{post.author.name}</p>
              <p className="text-muted-foreground">
                {formatDate(post.createdAt)} · {readingTime(post.content)} min read
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

/** Small stat tile used in the sidebar. */
function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof FileText;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-4" />
      </div>
      <div>
        <p className="text-lg font-semibold leading-none">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

/** Large 2×2 bento cell with a full-bleed image and overlay text. */
function BentoFeature({
  post,
  className,
}: {
  post: MockPost;
  className?: string;
}) {
  const href = `/news/${post.id}`;
  return (
    <Card
      className={cn(
        "group/card relative h-full overflow-hidden p-0 min-h-[18rem]",
        className,
      )}
    >
      <Link href={href} className="absolute inset-0 size-full" tabIndex={-1}>
        {post.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.thumbnail}
            alt={post.title}
            className="size-full object-cover transition-transform duration-700 group-hover/card:scale-105"
          />
        ) : (
          <div className="size-full bg-gradient-to-br from-primary/30 to-muted" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
      </Link>
      <div className="absolute left-4 top-4 z-10 flex gap-2">
        {post.isFeatured ? <Badge>Featured</Badge> : null}
        {post.isPremium ? (
          <Badge
            variant="secondary"
            className="gap-1 bg-amber-500/90 text-white"
          >
            <Crown className="size-3" />
            Premium
          </Badge>
        ) : null}
      </div>
      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-3 p-6">
        <div className="flex flex-wrap gap-2">
          {post.tags.slice(0, 3).map((tag) => (
            <Badge
              key={tag}
              variant="outline"
              className="border-white/25 bg-white/10 font-normal text-white"
            >
              {tag}
            </Badge>
          ))}
        </div>
        <Link href={href}>
          <h3 className="line-clamp-3 text-2xl font-bold tracking-tight text-balance text-white transition-colors group-hover/card:text-white/90 sm:line-clamp-none sm:text-3xl">
            {post.title}
          </h3>
        </Link>
        <p className="line-clamp-2 text-sm text-white/75 sm:text-base">
          {post.content}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/70">
          <Avatar size="sm">
            <AvatarFallback className="bg-white/20 text-xs text-white">
              {getInitials(post.author.name)}
            </AvatarFallback>
          </Avatar>
          <span className="font-medium text-white/90">{post.author.name}</span>
          <span className="text-white/40">·</span>
          <span>{formatDate(post.createdAt)}</span>
          <span className="text-white/40">·</span>
          <span>{readingTime(post.content)} min read</span>
        </div>
      </div>
    </Card>
  );
}

/** Tall bento cell — image on top, content below; spans 2 rows on lg. */
function BentoTall({
  post,
  className,
}: {
  post: MockPost;
  className?: string;
}) {
  const href = `/news/${post.id}`;
  return (
    <Card
      className={cn(
        "group/card flex h-full flex-col gap-0 overflow-hidden p-0",
        className,
      )}
    >
      <Link
        href={href}
        className="relative block h-36 shrink-0 overflow-hidden bg-muted lg:h-auto lg:flex-1"
        tabIndex={-1}
      >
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
        {post.isFeatured ? (
          <Badge className="absolute left-3 top-3">Featured</Badge>
        ) : null}
        {post.isPremium ? (
          <Badge
            variant="secondary"
            className="absolute right-3 top-3 gap-1 bg-amber-500/15 text-amber-700 dark:text-amber-400"
          >
            <Crown className="size-3" />
            Premium
          </Badge>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4 lg:p-5">
        <div className="flex flex-wrap gap-1.5">
          {post.tags.slice(0, 2).map((tag) => (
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
        <div className="mt-auto flex items-center gap-3 pt-2 text-xs text-muted-foreground">
          <span>{formatDate(post.createdAt)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" />
            {readingTime(post.content)} min
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye className="size-3" />
            {post.views.toLocaleString()}
          </span>
        </div>
      </div>
    </Card>
  );
}

/** Compact 1×1 bento cell — small image, tags, title, and meta. */
function BentoCompact({
  post,
  className,
}: {
  post: MockPost;
  className?: string;
}) {
  const href = `/news/${post.id}`;
  return (
    <Card
      className={cn(
        "group/card flex h-full flex-col gap-0 overflow-hidden p-0",
        className,
      )}
    >
      <Link
        href={href}
        className="relative block h-36 shrink-0 overflow-hidden bg-muted"
        tabIndex={-1}
      >
        {post.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.thumbnail}
            alt={post.title}
            className="size-full object-cover transition-transform duration-500 group-hover/card:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Clock className="size-6" />
          </div>
        )}
        {post.isFeatured ? (
          <Badge className="absolute left-3 top-3">Featured</Badge>
        ) : null}
        {post.isPremium ? (
          <Badge
            variant="secondary"
            className="absolute right-3 top-3 gap-1 bg-amber-500/15 text-amber-700 dark:text-amber-400"
          >
            <Crown className="size-3" />
            Premium
          </Badge>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap gap-1.5">
          {post.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="outline" className="font-normal">
              {tag}
            </Badge>
          ))}
        </div>
        <Link href={href}>
          <h3 className="line-clamp-2 text-base font-semibold leading-snug tracking-tight transition-colors group-hover/card:text-primary">
            {post.title}
          </h3>
        </Link>
        <div className="mt-auto flex items-center gap-3 pt-1 text-xs text-muted-foreground">
          <span>{formatDate(post.createdAt)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3" />
            {readingTime(post.content)} min
          </span>
          <span className="inline-flex items-center gap-1">
            <Eye className="size-3" />
            {post.views.toLocaleString()}
          </span>
        </div>
      </div>
    </Card>
  );
}
