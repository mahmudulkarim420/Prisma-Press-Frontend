import { verifySession } from "@/lib/auth-dal";
import { getPostsByAuthor } from "@/lib/mock-data";
import { MyPostsTable } from "./_components/my-posts-table";

export default async function MyPostsPage() {
  const session = await verifySession();

  // The dashboard layout already redirects unauthenticated users, but we
  // keep a defensive guard here for type safety.
  if (!session) return null;

  // Use the verified user's id to fetch "their" posts from mock data.
  // Falls back to a known author if the id isn't in the mock set.
  const posts = getPostsByAuthor(session.user.id).length
    ? getPostsByAuthor(session.user.id)
    : getPostsByAuthor("u-002");

  return <MyPostsTable posts={posts} />;
}
