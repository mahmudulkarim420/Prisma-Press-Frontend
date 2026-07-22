"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X, Clock, MessageSquare } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

import { getInitials } from "@/lib/auth";
import { timeAgo, type MockComment, type CommentStatus } from "@/lib/mock-data";

const STATUS_BADGE: Record<CommentStatus, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  APPROVED: { label: "Approved", variant: "default" },
  PENDING: { label: "Pending", variant: "secondary" },
  REJECTED: { label: "Rejected", variant: "destructive" },
};

/**
 * Admin comment moderation queue (mock — no backend).
 *
 * Renders comments needing review with approve / reject actions. State is
 * local; actions are simulated with a short delay.
 */
export function ModerationQueue({
  comments,
}: {
  comments: MockComment[];
}) {
  const [items, setItems] = useState(comments);
  const [acting, setActing] = useState<string | null>(null);

  async function moderate(id: string, status: CommentStatus) {
    setActing(id);
    // Simulate PATCH /api/comments/:id/moderate
    await new Promise((r) => setTimeout(r, 500));
    setItems((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status } : c))
    );
    setActing(null);
  }

  const pending = items.filter((c) => c.status === "PENDING");
  const flagged = items.filter((c) => c.status === "REJECTED");

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="size-5 text-muted-foreground" />
            Comment moderation
          </CardTitle>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="secondary">{pending.length} pending</Badge>
            <Badge variant="destructive">{flagged.length} rejected</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        {items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No comments need moderation right now.
          </p>
        ) : (
          items.map((comment, i) => {
            const badge = STATUS_BADGE[comment.status];
            return (
              <div key={comment.id}>
                <div className="flex gap-3 px-2 py-3">
                  <Avatar size="sm" className="mt-0.5 shrink-0">
                    <AvatarFallback className="text-xs">
                      {getInitials(comment.author?.name ?? "?")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">
                        {comment.author?.name ?? "Unknown"}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {timeAgo(comment.createdAt)}
                      </span>
                      <Badge variant={badge.variant} className="font-normal">
                        {badge.label}
                      </Badge>
                    </div>
                    <p className="text-sm text-foreground/90">
                      {comment.content}
                    </p>
                    {comment.post && (
                      <Link
                        href={`/news/${comment.postId}`}
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        on &ldquo;{comment.post.title}&rdquo;
                      </Link>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => moderate(comment.id, "APPROVED")}
                      disabled={acting === comment.id}
                      className="text-emerald-600 hover:text-emerald-700"
                      aria-label="Approve comment"
                    >
                      {acting === comment.id ? (
                        <Clock className="size-4 animate-spin" />
                      ) : (
                        <Check className="size-4" />
                      )}
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => moderate(comment.id, "REJECTED")}
                      disabled={acting === comment.id}
                      className="text-destructive hover:text-destructive"
                      aria-label="Reject comment"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                </div>
                {i < items.length - 1 && <Separator />}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
