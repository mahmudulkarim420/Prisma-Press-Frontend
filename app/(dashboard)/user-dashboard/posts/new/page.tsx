import { redirect } from "next/navigation";

import { verifySession } from "@/lib/auth-dal";
import { hasMinimumRole, getDashboardPathForRole } from "@/lib/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { PostEditor } from "../_components/post-editor";

/** Create post page. Requires at least `author` role. */
export default async function CreatePostPage() {
  const session = await verifySession();

  if (!session) {
    redirect("/login");
  }

  // Only authors and admins can create posts
  if (!hasMinimumRole(session.user.role, "author")) {
    redirect(getDashboardPathForRole(session.user.role));
  }

  return <PostEditor authorId={session.user.id} />;
}
