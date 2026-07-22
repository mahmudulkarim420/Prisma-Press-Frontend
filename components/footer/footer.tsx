import Link from "next/link";

import { Newspaper } from "lucide-react";

import { cn } from "@/lib/utils";
import { footerSections, footerSocials } from "./footer-config";

/**
 * Site-wide footer.
 *
 * Rendered once in the root layout so it appears on every route. It is a
 * Server Component (no client interactivity needed) and uses the same
 * container width, brand mark, and theme tokens as the Navbar so the two
 * bookends feel like one design system.
 *
 * Layout:
 *   ┌─────────────────────────────────────────────────────────┐
 *   │  brand + tagline        [Product] [Account] [Company] [Legal]   │  ← top
 *   ├─────────────────────────────────────────────────────────┤
 *   │  © 2026 Prisma Press          [social icons]   Built with Next.js │  ← bottom
 *   └─────────────────────────────────────────────────────────┘
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto w-full border-t border-border bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top: brand + link columns */}
        <div className="grid grid-cols-2 gap-8 py-12 md:grid-cols-6">
          {/* Brand block spans 2 columns on desktop */}
          <div className="col-span-2 md:col-span-2">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-md font-semibold tracking-tight"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Newspaper className="size-5" />
              </span>
              <span className="text-lg">Prisma Press</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              Independent reporting and analysis, published with clarity.
              Stay informed with the stories that matter.
            </p>
          </div>

          {/* Link sections fill the remaining 4 columns on desktop */}
          {footerSections.map((section) => (
            <div key={section.title} className="md:col-span-1">
              <h2 className="text-sm font-semibold text-foreground">
                {section.title}
              </h2>
              <ul className="mt-3 space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.title}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar: copyright + socials + built-with */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-border py-6 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            © {year} Prisma Press. All rights reserved.
          </p>

          <div className="flex items-center gap-1">
            {footerSocials.map((social) => (
              <Link
                key={social.title}
                href={social.href}
                aria-label={social.title}
                className={cn(
                  "flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors",
                  "hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                )}
              >
                <social.icon className="size-4" />
              </Link>
            ))}
          </div>

          <p className="text-sm text-muted-foreground">
            Built with{" "}
            <Link
              href="https://nextjs.org"
              className="font-medium text-foreground transition-colors hover:text-primary"
            >
              Next.js
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
