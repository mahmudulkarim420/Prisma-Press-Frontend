import { notFound, redirect } from "next/navigation";

import { verifySession } from "@/lib/auth-dal";
import { hasMinimumRole, getDashboardPathForRole } from "@/lib/auth";
import { getPostById } from "@/lib/mock-data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { PostEditor } from "../../_components/post-editor";

/** Edit post page. Requires at least `author` role and ownership (or admin). */
export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await verifySession();

  if (!session) {
    redirect("/login");
  }

  if (!hasMinimumRole(session.user.role, "author")) {
    redirect(getDashboardPathForRole(session.user.role));
  }

  const { id } = await params;
  const post = getPostById(id);

  if (!post) {
    notFound();
  }

  // Only the author or an admin can edit
  const isOwner = post.authorId === session.user.id;
  const isAdmin = session.user.role === "admin";
  if (!isOwner && !isAdmin) {
    return (
      <Card className="mx-auto max-w-md">
        <CardHeader>
          <CardTitle>Access denied</CardTitle>
          <CardDescription>
            You can only edit posts that you own.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return <PostEditor post={post} authorId={session.user.id} />;
}
