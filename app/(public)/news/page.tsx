"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, X, Clock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import { PostCard } from "@/components/posts/post-card";
import {
  getPublishedPosts,
  getAllTags,
  type MockPost,
} from "@/lib/mock-data";

type SortKey = "newest" | "oldest" | "views" | "comments";

const PAGE_SIZE = 6;

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "views", label: "Most viewed" },
  { value: "comments", label: "Most discussed" },
];

export default function NewsPage() {
  const allPosts = useMemo(() => getPublishedPosts(), []);
  const allTags = useMemo(() => getAllTags(), []);

  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>("newest");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let posts: MockPost[] = [...allPosts];

    // text search across title + tags + content
    const q = query.trim().toLowerCase();
    if (q) {
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.author.name.toLowerCase().includes(q)
      );
    }

    // tag filter
    if (activeTag) {
      posts = posts.filter((p) => p.tags.includes(activeTag));
    }

    // sort
    posts.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return +new Date(a.createdAt) - +new Date(b.createdAt);
        case "views":
          return b.views - a.views;
        case "comments":
          return b._count.comments - a._count.comments;
        case "newest":
        default:
          return +new Date(b.createdAt) - +new Date(a.createdAt);
      }
    });

    return posts;
  }, [allPosts, query, activeTag, sort]);

  const totalPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPage);
  const paged = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const hasFilters = query.trim() !== "" || activeTag !== null;

  function resetFilters() {
    setQuery("");
    setActiveTag(null);
    setSort("newest");
    setPage(1);
  }

  // reset to page 1 whenever filters change
  function applyQuery(v: string) {
    setQuery(v);
    setPage(1);
  }
  function applyTag(tag: string | null) {
    setActiveTag((cur) => (cur === tag ? null : tag));
    setPage(1);
  }
  function applySort(v: SortKey) {
    setSort(v);
    setPage(1);
  }

  return (
    <main className="flex-1">
      {/* Page header */}
      <section className="border-b border-border bg-muted/30">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Badge variant="outline" className="mb-4 gap-1.5">
            <Clock className="size-3" />
            Updated daily
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            News & Articles
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Deep dives, practical guides, and field notes from the Prisma Press
            newsroom. Search by keyword, filter by topic, or just browse the
            latest below.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_280px]">
          {/* Main column */}
          <div className="space-y-8">
            {/* Filter bar */}
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => applyQuery(e.target.value)}
                    placeholder="Search articles, tags, or authors…"
                    className="pl-9"
                    aria-label="Search articles"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => applyQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      aria-label="Clear search"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="size-4 text-muted-foreground" />
                  <Select value={sort} onValueChange={(v) => applySort(v as SortKey)}>
                    <SelectTrigger className="w-[170px]" aria-label="Sort articles">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SORT_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Active tag chip + result count */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  {filtered.length === 0
                    ? "No articles match your filters."
                    : `Showing ${paged.length} of ${filtered.length} article${
                        filtered.length === 1 ? "" : "s"
                      }`}
                </p>
                <div className="flex items-center gap-2">
                  {activeTag && (
                    <Badge variant="secondary" className="gap-1.5">
                      #{activeTag}
                      <button
                        type="button"
                        onClick={() => applyTag(activeTag)}
                        className="rounded-full p-0.5 transition-colors hover:bg-background/40"
                        aria-label={`Remove ${activeTag} filter`}
                      >
                        <X className="size-3" />
                      </button>
                    </Badge>
                  )}
                  {hasFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={resetFilters}
                      className="h-7 text-xs"
                    >
                      Reset filters
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Results grid */}
            {paged.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {paged.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
                  <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                    <Search className="size-6 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium">No articles found</p>
                    <p className="text-sm text-muted-foreground">
                      Try a different keyword or clear your filters to see
                      everything.
                    </p>
                  </div>
                  {hasFilters && (
                    <Button variant="outline" size="sm" onClick={resetFilters}>
                      Clear all filters
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Pagination */}
            {totalPage > 1 && (
              <div className="flex flex-col items-center gap-3">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setPage((p) => Math.max(1, p - 1));
                        }}
                        aria-disabled={currentPage === 1}
                        className={
                          currentPage === 1
                            ? "pointer-events-none opacity-50"
                            : ""
                        }
                      />
                    </PaginationItem>
                    {Array.from({ length: totalPage }, (_, i) => i + 1).map(
                      (p) => (
                        <PaginationItem key={p}>
                          <PaginationLink
                            href="#"
                            isActive={p === currentPage}
                            onClick={(e) => {
                              e.preventDefault();
                              setPage(p);
                            }}
                          >
                            {p}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    )}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setPage((p) => Math.min(totalPage, p + 1));
                        }}
                        aria-disabled={currentPage === totalPage}
                        className={
                          currentPage === totalPage
                            ? "pointer-events-none opacity-50"
                            : ""
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
                <p className="text-xs text-muted-foreground">
                  Page {currentPage} of {totalPage}
                </p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Browse by topic</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {allTags.length > 0 ? (
                  allTags.map(({ tag, count }) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => applyTag(tag)}
                      className="focus:outline-none"
                    >
                      <Badge
                        variant={activeTag === tag ? "default" : "outline"}
                        className="cursor-pointer font-normal transition-colors"
                      >
                        #{tag}
                        <span className="ml-1 text-muted-foreground">
                          {count}
                        </span>
                      </Badge>
                    </button>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No tags yet.</p>
                )}
              </CardContent>
            </Card>

            <Card className="bg-muted/30">
              <CardHeader>
                <CardTitle className="text-base">Writing for us</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>
                  We publish practical, no-fluff pieces on databases, auth,
                  payments, and the developer experience around them.
                </p>
                <Button
                  nativeButton={false}
                  render={<Link href="/register" />}
                  size="sm"
                >
                  Become a contributor
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </main>
  );
}
