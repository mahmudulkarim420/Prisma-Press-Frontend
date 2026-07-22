import {
  AtSign,
  Code,
  MessageCircle,
  Rss,
  Share2,
  type LucideIcon,
} from "lucide-react";

/**
 * Footer link sections.
 *
 * Each section renders as a titled column of links. Keep this list as the
 * single source of truth so the footer stays in sync if routes change.
 */
export type FooterLink = {
  title: string;
  href: string;
};

export type FooterSection = {
  title: string;
  links: FooterLink[];
};

export const footerSections: FooterSection[] = [
  {
    title: "Product",
    links: [
      { title: "Home", href: "/" },
      { title: "News", href: "/news" },
      { title: "Pricing", href: "/subscription" },
      { title: "Dashboard", href: "/user-dashboard" },
      { title: "Profile", href: "/user-dashboard/profile" },
    ],
  },
  {
    title: "Account",
    links: [
      { title: "Sign in", href: "/login" },
      { title: "Create account", href: "/register" },
      { title: "My Posts", href: "/user-dashboard/my-posts" },
      { title: "Settings", href: "/user-dashboard/settings" },
    ],
  },
  {
    title: "Company",
    links: [
      { title: "About", href: "/" },
      { title: "Contact", href: "/" },
      { title: "Careers", href: "/" },
      { title: "Press Kit", href: "/" },
    ],
  },
  {
    title: "Legal",
    links: [
      { title: "Privacy", href: "/" },
      { title: "Terms", href: "/" },
      { title: "Cookies", href: "/" },
      { title: "Accessibility", href: "/" },
    ],
  },
];

/**
 * Social media links rendered as icon buttons in the footer's bottom bar.
 * `icon` is the lucide component used for the button.
 */
export type FooterSocial = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export const footerSocials: FooterSocial[] = [
  { title: "Twitter", href: "https://twitter.com", icon: AtSign },
  { title: "GitHub", href: "https://github.com", icon: Code },
  { title: "LinkedIn", href: "https://linkedin.com", icon: Share2 },
  { title: "Facebook", href: "https://facebook.com", icon: MessageCircle },
  { title: "RSS", href: "/news", icon: Rss },
];
