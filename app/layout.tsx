import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { Navbar } from "@/components/navbar/navbar";
import { Footer } from "@/components/footer/footer";
import { getMe } from "@/hook/getMe";
import { Toaster } from "sonner";

// Always re-run this layout on every request so the Navbar correctly reflects
// the live auth state (logged in vs. logged out) without stale cache issues.
export const dynamic = "force-dynamic";
export const revalidate = 0;

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Fetch the current user on every request (no-store) so the navbar can
  // render the correct auth state. getMe() handles token refresh internally.
  const me = await getMe();
  const user = me.success ? me.user : null;

  return (
    <html
      lang="en"
      className={cn("h-full antialiased", "font-sans", geist.variable)}
    >
      <body className="min-h-full flex flex-col">
        <Navbar user={user} />
        {children}
        <Footer />
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
