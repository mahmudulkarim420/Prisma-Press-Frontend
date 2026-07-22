"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  Save,
  Eye,
  X,
  Plus,
  Send,
  Star,
  Image as ImageIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MockPost, PostStatus } from "@/lib/mock-data";
import { readingTime } from "@/lib/mock-data";

const STATUS_OPTIONS: { value: PostStatus; label: string }[] = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "ARCHIVED", label: "Archived" },
];

type EditorProps = {
  /** Existing post for edit mode; omit for create mode. */
  post?: MockPost;
  /** The author id of the current user. */
  authorId: string;
};

/**
 * Shared post editor used by both the create and edit pages.
 *
 * Create mode mirrors `POST /api/posts` (title, content, tags required;
 * thumbnail, isFeatured, status optional). Edit mode mirrors
 * `PATCH /api/posts/:postId` (all fields optional). Submission is simulated.
 */
export function PostEditor({ post, authorId }: EditorProps) {
  const router = useRouter();
  const isEdit = Boolean(post);

  const [title, setTitle] = useState(post?.title ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [thumbnail, setThumbnail] = useState(post?.thumbnail ?? "");
  const [tags, setTags] = useState<string[]>(post?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [status, setStatus] = useState<PostStatus>(post?.status ?? "DRAFT");
  const [isFeatured, setIsFeatured] = useState(post?.isFeatured ?? false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const minutes = readingTime(content);
  const wordCount = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;
  const canSave = title.trim().length > 0 && content.trim().length > 0;

  function addTag() {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, "-");
    if (t && !tags.includes(t)) {
      setTags((prev) => [...prev, t]);
    }
    setTagInput("");
  }

  function removeTag(tag: string) {
    setTags((prev) => prev.filter((t) => t !== tag));
  }

  async function handleSubmit(publishNow = false) {
    if (!canSave) return;
    setSaving(true);
    setSaved(false);
    // Simulate a network round-trip to POST/PATCH /api/posts
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    setSaved(true);
    if (publishNow) {
      // Navigate to the post list after publishing
      router.push("/user-dashboard/my-posts");
    } else {
      setTimeout(() => setSaved(false), 2500);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header / breadcrumb */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            nativeButton={false}
            render={<Link href="/user-dashboard/my-posts" />}
            variant="outline"
            size="icon"
            aria-label="Back to my posts"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {isEdit ? "Edit post" : "Create post"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isEdit
                ? "Update your article and save changes."
                : "Write a new article for Prisma Press."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {saved && (
            <Badge
              variant="secondary"
              className="gap-1 text-emerald-600 dark:text-emerald-400"
            >
              <Save className="size-3" />
              Saved
            </Badge>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowPreview((p) => !p)}
            className="gap-1.5"
          >
            <Eye className="size-4" />
            {showPreview ? "Editor" : "Preview"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Main editor / preview */}
        <div className="space-y-6">
          {showPreview ? (
            <Card>
              <CardHeader>
                <CardTitle className="sr-only">Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {thumbnail && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumbnail}
                    alt={title || "Cover preview"}
                    className="aspect-[16/9] w-full rounded-lg object-cover"
                  />
                )}
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      #{tag}
                    </Badge>
                  ))}
                </div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {title || "Untitled post"}
                </h1>
                <div className="prose prose-neutral max-w-none dark:prose-invert">
                  {content ? (
                    content
                      .split("\n")
                      .map((para, i) =>
                        para.trim() ? (
                          <p key={i}>{para}</p>
                        ) : (
                          <br key={i} />
                        )
                      )
                  ) : (
                    <p className="text-muted-foreground">
                      Nothing to preview yet.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Content</CardTitle>
                <CardDescription>
                  Write your article using plain text. Paragraphs are
                  separated by blank lines.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    placeholder="An eye-catching headline…"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="text-lg"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="content">Body</Label>
                    <span className="text-xs text-muted-foreground">
                      {wordCount} words · {minutes} min read
                    </span>
                  </div>
                  <Textarea
                    id="content"
                    placeholder="Tell your story…"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[400px] resize-y font-mono text-sm leading-relaxed"
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar settings */}
        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          {/* Publish card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Publish</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus(v as PostStatus)}
                >
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label htmlFor="featured" className="text-sm">
                    Featured
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Highlight on the homepage.
                  </p>
                </div>
                <Switch
                  id="featured"
                  checked={isFeatured}
                  onCheckedChange={() => setIsFeatured((p) => !p)}
                />
              </div>

              <Separator />

              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleSubmit(false)}
                  disabled={!canSave || saving}
                  className="w-full gap-1.5"
                >
                  {saving ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  Save {status === "DRAFT" ? "draft" : "changes"}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setStatus("PUBLISHED");
                    handleSubmit(true);
                  }}
                  disabled={!canSave || saving}
                  className="w-full gap-1.5"
                >
                  {saving ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  Publish
                </Button>
              </div>
              {!canSave && (
                <p className="text-center text-xs text-muted-foreground">
                  Title and content are required.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Thumbnail card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ImageIcon className="size-4" />
                Cover image
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="thumbnail" className="sr-only">
                  Thumbnail URL
                </Label>
                <Input
                  id="thumbnail"
                  placeholder="https://example.com/cover.jpg"
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                />
              </div>
              {thumbnail && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={thumbnail}
                  alt="Cover preview"
                  className="aspect-video w-full rounded-md border object-cover"
                />
              )}
            </CardContent>
          </Card>

          {/* Tags card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tags</CardTitle>
              <CardDescription>
                Add up to 5 tags to help readers find your post.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="Add a tag…"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  disabled={tags.length >= 5}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={addTag}
                  disabled={!tagInput.trim() || tags.length >= 5}
                  aria-label="Add tag"
                >
                  <Plus className="size-4" />
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="gap-1 pr-1"
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="rounded-full p-0.5 hover:bg-muted-foreground/20"
                        aria-label={`Remove ${tag}`}
                      >
                        <X className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Meta card */}
          {isEdit && post && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Post info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Views</span>
                  <span className="font-medium">{post.views.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Comments</span>
                  <span className="font-medium">{post._count.comments}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Premium</span>
                  {post.isPremium ? (
                    <Badge variant="secondary" className="gap-1">
                      <Star className="size-3" />
                      Yes
                    </Badge>
                  ) : (
                    <span className="font-medium">No</span>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
