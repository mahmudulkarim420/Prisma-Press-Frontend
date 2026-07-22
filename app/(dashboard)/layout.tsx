import { redirect } from "next/navigation";

import { verifySession } from "@/lib/auth-dal";

/**
 * Server-side authentication guard for every dashboard route.
 *
 * This layout wraps all three dashboard areas, so it only performs the
 * shared AUTHENTICATION check — role checks belong in each page (which
 * knows its own required role). `verifySession()` is memoized per render
 * pass, so calling it here AND in the page is one backend round trip.
 * ⚠️ `redirect()` throws — keep it outside any try/catch.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await verifySession();

  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent("/user-dashboard")}`);
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      {children}
    </main>
  );
}
