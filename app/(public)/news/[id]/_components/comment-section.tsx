"use client";

import { useState } from "react";
import { MessageSquare, Send, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

import { getInitials } from "@/lib/auth";
import { timeAgo, type MockComment } from "@/lib/mock-data";

/**
 * Interactive comment section for a post detail page.
 *
 * Renders existing comments and a (mock) comment composer. No backend is
 * wired up — new comments are held in local state for demonstration.
 */
export function CommentSection({
  postId,
  initialComments,
  isPremium,
}: {
  postId: string;
  initialComments: MockComment[];
  isPremium: boolean;
}) {
  const [comments, setComments] = useState<MockComment[]>(initialComments);
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const approved = comments.filter((c) => c.status === "APPROVED");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    setSubmitting(true);
    // Simulate a network round-trip
    await new Promise((r) => setTimeout(r, 600));
    const newComment: MockComment = {
      id: `c-new-${Date.now()}`,
      content: draft.trim(),
      authorId: "u-002",
      postId,
      status: "PENDING",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      author: { id: "u-002", name: "Marcus Chen", email: "marcus@prismapress.io" },
    };
    setComments((prev) => [newComment, ...prev]);
    setDraft("");
    setSubmitting(false);
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-2">
        <MessageSquare className="size-5 text-muted-foreground" />
        <h2 className="text-xl font-semibold tracking-tight">
          Discussion{" "}
          <span className="text-base font-normal text-muted-foreground">
            ({approved.length})
          </span>
        </h2>
      </div>

      {/* Composer */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Join the conversation</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Share your thoughts…"
              rows={4}
              disabled={submitting}
            />
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Comments are moderated before they appear publicly.
              </p>
              <Button type="submit" size="sm" disabled={submitting || !draft.trim()}>
                {submitting ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Posting…
                  </>
                ) : (
                  <>
                    <Send className="size-4" />
                    Post comment
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Comment list */}
      {approved.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
            <MessageSquare className="size-6 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              No comments yet — be the first to share your thoughts.
            </p>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-4">
          {approved.map((comment) => (
            <li key={comment.id}>
              <Card>
                <CardContent className="flex gap-3 p-4 sm:gap-4 sm:p-5">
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
                    </div>
                    <p className="text-sm leading-relaxed text-foreground/90">
                      {comment.content}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {isPremium && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-700 dark:text-amber-400">
          <Lock className="size-4 shrink-0" />
          <span>
            This is a premium article. Some content is reserved for
            subscribers.{" "}
            <Badge variant="secondary" className="ml-1 gap-1 bg-amber-500/15">
              Premium
            </Badge>
          </span>
        </div>
      )}
    </section>
  );
}
