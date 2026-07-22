"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Eye,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Trash2,
  FileText,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  formatDate,
  type MockPost,
  type PostStatus,
} from "@/lib/mock-data";

type StatusFilter = "ALL" | PostStatus;

const STATUS_BADGE: Record<PostStatus, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  PUBLISHED: { label: "Published", variant: "default" },
  DRAFT: { label: "Draft", variant: "secondary" },
  ARCHIVED: { label: "Archived", variant: "outline" },
};

type SortKey = "newest" | "oldest" | "views";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "views", label: "Most viewed" },
];

/**
 * Interactive "My Posts" management table.
 *
 * Renders the current user's posts with search, status filter, sort, and a
 * per-row action menu (view / edit / delete). No backend is wired up — all
 * state is local and for demonstration only.
 */
export function MyPostsTable({ posts }: { posts: MockPost[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [sort, setSort] = useState<SortKey>("newest");

  const counts = useMemo(() => {
    return {
      ALL: posts.length,
      PUBLISHED: posts.filter((p) => p.status === "PUBLISHED").length,
      DRAFT: posts.filter((p) => p.status === "DRAFT").length,
      ARCHIVED: posts.filter((p) => p.status === "ARCHIVED").length,
    } as Record<StatusFilter, number>;
  }, [posts]);

  const filtered = useMemo(() => {
    let result = [...posts];

    if (status !== "ALL") {
      result = result.filter((p) => p.status === status);
    }

    const q = query.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    result.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return +new Date(a.createdAt) - +new Date(b.createdAt);
        case "views":
          return b.views - a.views;
        case "newest":
        default:
          return +new Date(b.createdAt) - +new Date(a.createdAt);
      }
    });

    return result;
  }, [posts, status, query, sort]);

  const tabs: { value: StatusFilter; label: string }[] = [
    { value: "ALL", label: "All" },
    { value: "PUBLISHED", label: "Published" },
    { value: "DRAFT", label: "Drafts" },
    { value: "ARCHIVED", label: "Archived" },
  ];

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Posts</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your articles — {posts.length} total across all statuses.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/user-dashboard/posts/new" />}>
          <Plus className="size-4" />
          New post
        </Button>
      </div>

      {/* Status tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setStatus(tab.value)}
            className="focus:outline-none"
          >
            <Badge
              variant={status === tab.value ? "default" : "outline"}
              className="cursor-pointer gap-1.5 px-3 py-1.5 text-sm transition-colors"
            >
              {tab.label}
              <span className="rounded bg-background/40 px-1.5 text-xs">
                {counts[tab.value]}
              </span>
            </Badge>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or tag…"
            className="pl-9"
            aria-label="Search my posts"
          />
        </div>
        <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
          <SelectTrigger className="w-[170px]" aria-label="Sort my posts">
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

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Title</TableHead>
                <TableHead className="hidden md:table-cell">Status</TableHead>
                <TableHead className="hidden lg:table-cell">Tags</TableHead>
                <TableHead className="hidden sm:table-cell">Views</TableHead>
                <TableHead className="hidden md:table-cell">Comments</TableHead>
                <TableHead className="hidden md:table-cell">Updated</TableHead>
                <TableHead className="w-10 text-right pr-4">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <FileText className="size-6" />
                      <p className="text-sm">
                        {query || status !== "ALL"
                          ? "No posts match your filters."
                          : "You haven't written any posts yet."}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((post) => {
                  const badge = STATUS_BADGE[post.status];
                  return (
                    <TableRow key={post.id}>
                      <TableCell className="pl-4 max-w-[280px]">
                        <Link
                          href={`/news/${post.id}`}
                          className="block truncate font-medium hover:text-primary"
                        >
                          {post.title}
                        </Link>
                        <p className="truncate text-xs text-muted-foreground md:hidden">
                          {badge.label} · {post.views.toLocaleString()} views
                        </p>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {post.tags.slice(0, 2).map((tag) => (
                            <Badge key={tag} variant="outline" className="font-normal">
                              {tag}
                            </Badge>
                          ))}
                          {post.tags.length > 2 && (
                            <span className="text-xs text-muted-foreground">
                              +{post.tags.length - 2}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                          <Eye className="size-3.5" />
                          {post.views.toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                          <MessageSquare className="size-3.5" />
                          {post._count.comments}
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                        {formatDate(post.updatedAt)}
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button variant="ghost" size="icon-sm" aria-label="Post actions" />
                            }
                          >
                            <MoreHorizontal className="size-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem render={<Link href={`/news/${post.id}`} />}>
                              <Eye className="size-4" />
                              View post
                            </DropdownMenuItem>
                            <DropdownMenuItem render={<Link href={`/user-dashboard/posts/${post.id}/edit`} />}>
                              <Pencil className="size-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive focus:text-destructive">
                              <Trash2 className="size-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
