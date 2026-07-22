/**
 * Mock data + types for the Prisma Press frontend UI.
 *
 * These types mirror the data models documented in API.md so the UI can be
 * built against a stable shape before the backend is wired up. No network
 * calls are made — everything here is static/sample data for design purposes.
 */

/* ------------------------------------------------------------------ *
 * Enums (mirrors prisma/schema/enums.prisma)
 * ------------------------------------------------------------------ */

export type PostStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type CommentStatus = "PENDING" | "APPROVED" | "REJECTED";
export type SubscriptionStatus = "ACTIVE" | "CANCELED" | "EXPIRED";
export type Role = "USER" | "ADMIN";
export type ActiveStatus = "ACTIVE" | "INACTIVE";

/* ------------------------------------------------------------------ *
 * Data models (mirrors API.md "Data Models")
 * ------------------------------------------------------------------ */

export type MockUser = {
  id: string;
  name: string;
  email: string;
  activeStatus: ActiveStatus;
  role: Role;
  stripeCustomerId: string | null;
  createdAt: string;
  updatedAt: string;
  profile?: {
    id: string;
    profilePhoto: string | null;
    bio: string | null;
    userId: string;
    createdAt: string;
    updatedAt: string;
  };
};

export type MockComment = {
  id: string;
  content: string;
  authorId: string;
  postId: string;
  status: CommentStatus;
  createdAt: string;
  updatedAt: string;
  author?: Pick<MockUser, "id" | "name" | "email">;
  post?: { id: string; title: string; views?: number };
};

export type MockPost = {
  id: string;
  title: string;
  content: string;
  thumbnail: string | null;
  isFeatured: boolean;
  status: PostStatus;
  tags: string[];
  views: number;
  authorId: string;
  isPremium: boolean;
  createdAt: string;
  updatedAt: string;
  author: Pick<MockUser, "id" | "name" | "email" | "role" | "activeStatus">;
  comments: MockComment[];
  _count: { comments: number };
};

export type MockPostStats = {
  totalPosts: number;
  totalPublishedPosts: number;
  totalDraftPosts: number;
  totalArchivedPosts: number;
  totalComments: number;
  totalApprovedComments: number;
  totalRejectedComments: number;
  totalPostViews: number;
};

export type MockSubscription = {
  id: string;
  userId: string;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  stripePriceId: string | null;
  stripeCurrentPeriodEnd: string | null;
  currentPlanEnd: string;
  status: SubscriptionStatus;
  createdAt: string;
  updatedAt: string;
  user: { id: string; name: string; email: string };
};

/* ------------------------------------------------------------------ *
 * Pagination meta (mirrors API.md "Standard Response Format")
 * ------------------------------------------------------------------ */

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};

/* ------------------------------------------------------------------ *
 * Sample authors
 * ------------------------------------------------------------------ */

export const mockAuthors: MockUser[] = [
  {
    id: "u-001",
    name: "Eleanor Whitfield",
    email: "eleanor@prismapress.io",
    activeStatus: "ACTIVE",
    role: "ADMIN",
    stripeCustomerId: "cus_eleanor",
    createdAt: "2026-01-12T09:00:00.000Z",
    updatedAt: "2026-07-18T14:22:00.000Z",
    profile: {
      id: "p-001",
      profilePhoto: null,
      bio: "Editor-in-chief. Covering databases, ORMs, and the future of the data layer.",
      userId: "u-001",
      createdAt: "2026-01-12T09:00:00.000Z",
      updatedAt: "2026-07-18T14:22:00.000Z",
    },
  },
  {
    id: "u-002",
    name: "Marcus Chen",
    email: "marcus@prismapress.io",
    activeStatus: "ACTIVE",
    role: "USER",
    stripeCustomerId: "cus_marcus",
    createdAt: "2026-02-03T11:30:00.000Z",
    updatedAt: "2026-07-20T08:15:00.000Z",
    profile: {
      id: "p-002",
      profilePhoto: null,
      bio: "Staff writer focused on TypeScript, edge computing, and developer tooling.",
      userId: "u-002",
      createdAt: "2026-02-03T11:30:00.000Z",
      updatedAt: "2026-07-20T08:15:00.000Z",
    },
  },
  {
    id: "u-003",
    name: "Priya Nair",
    email: "priya@prismapress.io",
    activeStatus: "ACTIVE",
    role: "USER",
    stripeCustomerId: null,
    createdAt: "2026-03-19T16:45:00.000Z",
    updatedAt: "2026-07-21T10:05:00.000Z",
    profile: {
      id: "p-003",
      profilePhoto: null,
      bio: "Reporting on open source, community, and the people behind the code.",
      userId: "u-003",
      createdAt: "2026-03-19T16:45:00.000Z",
      updatedAt: "2026-07-21T10:05:00.000Z",
    },
  },
];

/* ------------------------------------------------------------------ *
 * Sample comments
 * ------------------------------------------------------------------ */

export const mockComments: MockComment[] = [
  {
    id: "c-001",
    content:
      "This is the clearest explanation of the access/refresh token flow I've read all year. Bookmarking it.",
    authorId: "u-002",
    postId: "post-001",
    status: "APPROVED",
    createdAt: "2026-07-21T18:30:00.000Z",
    updatedAt: "2026-07-21T18:30:00.000Z",
    author: { id: "u-002", name: "Marcus Chen", email: "marcus@prismapress.io" },
  },
  {
    id: "c-002",
    content:
      "Would love a follow-up on how you handle token rotation when the refresh token itself expires.",
    authorId: "u-003",
    postId: "post-001",
    status: "APPROVED",
    createdAt: "2026-07-21T20:12:00.000Z",
    updatedAt: "2026-07-21T20:12:00.000Z",
    author: { id: "u-003", name: "Priya Nair", email: "priya@prismapress.io" },
  },
  {
    id: "c-003",
    content: "Spam content with suspicious links — should be reviewed.",
    authorId: "u-003",
    postId: "post-002",
    status: "PENDING",
    createdAt: "2026-07-22T07:40:00.000Z",
    updatedAt: "2026-07-22T07:40:00.000Z",
    author: { id: "u-003", name: "Priya Nair", email: "priya@prismapress.io" },
  },
  {
    id: "c-004",
    content: "Great breakdown of the pagination meta shape. Very handy for building table UIs.",
    authorId: "u-001",
    postId: "post-003",
    status: "APPROVED",
    createdAt: "2026-07-22T09:05:00.000Z",
    updatedAt: "2026-07-22T09:05:00.000Z",
    author: { id: "u-001", name: "Eleanor Whitfield", email: "eleanor@prismapress.io" },
  },
  {
    id: "c-005",
    content: "This comment violates community guidelines and should be removed.",
    authorId: "u-002",
    postId: "post-004",
    status: "REJECTED",
    createdAt: "2026-07-22T11:20:00.000Z",
    updatedAt: "2026-07-22T12:00:00.000Z",
    author: { id: "u-002", name: "Marcus Chen", email: "marcus@prismapress.io" },
  },
];

/* ------------------------------------------------------------------ *
 * Sample posts
 * ------------------------------------------------------------------ */

const lorem =
  "Prisma is a next-generation ORM that lets you work with your database through a generated, fully type-safe client. In this piece we walk through the core concepts — schemas, migrations, relations, and the query engine — and show how they fit together in a real production application. We also cover the patterns that scale: connection pooling, transaction boundaries, and how to keep your queries fast as your dataset grows.";

export const mockPosts: MockPost[] = [
  {
    id: "post-001",
    title: "Getting Started with Prisma: A Practical Walkthrough",
    content: lorem,
    thumbnail:
      "https://images.unsplash.com/photo-1633356122544-134635f6d6d7?w=1200&q=80&auto=format&fit=crop",
    isFeatured: true,
    status: "PUBLISHED",
    tags: ["typescript", "prisma", "orm"],
    views: 1284,
    authorId: "u-001",
    isPremium: false,
    createdAt: "2026-07-18T13:00:00.000Z",
    updatedAt: "2026-07-19T09:30:00.000Z",
    author: {
      id: "u-001",
      name: "Eleanor Whitfield",
      email: "eleanor@prismapress.io",
      role: "ADMIN",
      activeStatus: "ACTIVE",
    },
    comments: [mockComments[0], mockComments[1]],
    _count: { comments: 2 },
  },
  {
    id: "post-002",
    title: "JWT Auth Done Right: Access Tokens, Refresh Tokens & Cookies",
    content:
      "Authentication is easy to get wrong. This guide covers the dual-token strategy — short-lived access tokens paired with long-lived refresh tokens — and explains why HTTP-only cookies are the safest place to store them. We also dig into the refresh flow, rotation, and how to handle the edge cases that trip up most implementations.",
    thumbnail:
      "https://images.unsplash.com/photo-1614064641938-3bbee5f42c68?w=1200&q=80&auto=format&fit=crop",
    isFeatured: true,
    status: "PUBLISHED",
    tags: ["security", "jwt", "authentication"],
    views: 2048,
    authorId: "u-002",
    isPremium: true,
    createdAt: "2026-07-20T10:00:00.000Z",
    updatedAt: "2026-07-20T10:00:00.000Z",
    author: {
      id: "u-002",
      name: "Marcus Chen",
      email: "marcus@prismapress.io",
      role: "USER",
      activeStatus: "ACTIVE",
    },
    comments: [mockComments[2]],
    _count: { comments: 1 },
  },
  {
    id: "post-003",
    title: "Building a Pagination UI That Doesn't Lie to Your Users",
    content:
      "Pagination seems simple until you have to build it. Total counts drift, pages go empty, and the cursor vs. offset debate never ends. Here's how we think about pagination at Prisma Press — the meta object, the controls, and the small UX details that make a list feel trustworthy.",
    thumbnail:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80&auto=format&fit=crop",
    isFeatured: false,
    status: "PUBLISHED",
    tags: ["ux", "frontend", "pagination"],
    views: 642,
    authorId: "u-003",
    isPremium: false,
    createdAt: "2026-07-21T15:00:00.000Z",
    updatedAt: "2026-07-21T15:00:00.000Z",
    author: {
      id: "u-003",
      name: "Priya Nair",
      email: "priya@prismapress.io",
      role: "USER",
      activeStatus: "ACTIVE",
    },
    comments: [mockComments[3]],
    _count: { comments: 1 },
  },
  {
    id: "post-004",
    title: "Stripe Subscriptions: From Checkout to Webhook to Cancellation",
    content:
      "Recurring billing has a surprising number of moving parts. We trace a subscription from the first checkout session, through the webhook that confirms payment, to the cancellation flow that respects the end of the billing period. Along the way we cover idempotency, signature verification, and the state machine that keeps everything consistent.",
    thumbnail:
      "https://images.unsplash.com/photo-1556742049-0cf764fb2bba?w=1200&q=80&auto=format&fit=crop",
    isFeatured: true,
    status: "PUBLISHED",
    tags: ["stripe", "payments", "webhooks"],
    views: 931,
    authorId: "u-001",
    isPremium: true,
    createdAt: "2026-07-22T08:00:00.000Z",
    updatedAt: "2026-07-22T08:00:00.000Z",
    author: {
      id: "u-001",
      name: "Eleanor Whitfield",
      email: "eleanor@prismapress.io",
      role: "ADMIN",
      activeStatus: "ACTIVE",
    },
    comments: [mockComments[4]],
    _count: { comments: 1 },
  },
  {
    id: "post-005",
    title: "Type-Safe APIs with Zod: Validate at the Boundary",
    content:
      "Runtime validation and static types shouldn't be two separate worlds. With Zod you can define a schema once and derive both the TypeScript type and the runtime validator from it. This post shows the patterns we use to keep our API boundary trustworthy without drowning in boilerplate.",
    thumbnail:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80&auto=format&fit=crop",
    isFeatured: false,
    status: "PUBLISHED",
    tags: ["typescript", "zod", "validation"],
    views: 478,
    authorId: "u-002",
    isPremium: false,
    createdAt: "2026-07-22T11:00:00.000Z",
    updatedAt: "2026-07-22T11:00:00.000Z",
    author: {
      id: "u-002",
      name: "Marcus Chen",
      email: "marcus@prismapress.io",
      role: "USER",
      activeStatus: "ACTIVE",
    },
    comments: [],
    _count: { comments: 0 },
  },
  {
    id: "post-006",
    title: "The Prisma Schema: Modeling Relations Without Regret",
    content:
      "Your schema is the contract between your application and your data. Get it wrong and every query pays for it. We cover one-to-many, many-to-many, and the implicit vs. explicit relation tradeoff — with the exact migration steps so you can refactor without downtime.",
    thumbnail:
      "https://images.unsplash.com/photo-1544383839-2b593f9e2b3c?w=1200&q=80&auto=format&fit=crop",
    isFeatured: false,
    status: "PUBLISHED",
    tags: ["prisma", "database", "schema"],
    views: 356,
    authorId: "u-003",
    isPremium: false,
    createdAt: "2026-07-22T13:00:00.000Z",
    updatedAt: "2026-07-22T13:00:00.000Z",
    author: {
      id: "u-003",
      name: "Priya Nair",
      email: "priya@prismapress.io",
      role: "USER",
      activeStatus: "ACTIVE",
    },
    comments: [],
    _count: { comments: 0 },
  },
  {
    id: "post-007",
    title: "Draft: The Case for Server Components in Content Apps",
    content:
      "Work in progress — exploring when Server Components actually pay off in a publishing app, and when they just add ceremony. Notes so far: streaming, caching, and the data-fetching boundary.",
    thumbnail: null,
    isFeatured: false,
    status: "DRAFT",
    tags: ["nextjs", "react", "rsc"],
    views: 0,
    authorId: "u-001",
    isPremium: false,
    createdAt: "2026-07-22T12:00:00.000Z",
    updatedAt: "2026-07-22T12:30:00.000Z",
    author: {
      id: "u-001",
      name: "Eleanor Whitfield",
      email: "eleanor@prismapress.io",
      role: "ADMIN",
      activeStatus: "ACTIVE",
    },
    comments: [],
    _count: { comments: 0 },
  },
  {
    id: "post-008",
    title: "Archived: A 2025 Retrospective on Monorepo Tooling",
    content:
      "Originally published in 2025. We've archived this piece because the tooling landscape has moved on, but the lessons about workspace boundaries still hold.",
    thumbnail: null,
    isFeatured: false,
    status: "ARCHIVED",
    tags: ["tooling", "monorepo"],
    views: 1190,
    authorId: "u-002",
    isPremium: false,
    createdAt: "2025-12-01T10:00:00.000Z",
    updatedAt: "2026-06-01T10:00:00.000Z",
    author: {
      id: "u-002",
      name: "Marcus Chen",
      email: "marcus@prismapress.io",
      role: "USER",
      activeStatus: "ACTIVE",
    },
    comments: [],
    _count: { comments: 0 },
  },
];

/* ------------------------------------------------------------------ *
 * Aggregate stats (mirrors GET /api/posts/stats)
 * ------------------------------------------------------------------ */

export const mockPostStats: MockPostStats = {
  totalPosts: 8,
  totalPublishedPosts: 6,
  totalDraftPosts: 1,
  totalArchivedPosts: 1,
  totalComments: 5,
  totalApprovedComments: 3,
  totalRejectedComments: 1,
  totalPostViews: 6929,
};

/* ------------------------------------------------------------------ *
 * Sample subscription (mirrors GET /api/subscription/status)
 * ------------------------------------------------------------------ */

export const mockSubscription: MockSubscription = {
  id: "sub-001",
  userId: "u-002",
  stripeCustomerId: "cus_marcus",
  stripeSubscriptionId: "sub_1MabcXYZ",
  stripePriceId: "price_1MabcXYZ",
  stripeCurrentPeriodEnd: "2026-08-22T13:00:00.000Z",
  currentPlanEnd: "2026-08-22T13:00:00.000Z",
  status: "ACTIVE",
  createdAt: "2026-07-22T13:00:00.000Z",
  updatedAt: "2026-07-22T13:00:00.000Z",
  user: { id: "u-002", name: "Marcus Chen", email: "marcus@prismapress.io" },
};

/* ------------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------------ */

/** All published posts, newest first. */
export function getPublishedPosts(): MockPost[] {
  return mockPosts
    .filter((p) => p.status === "PUBLISHED")
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

/** Featured published posts. */
export function getFeaturedPosts(): MockPost[] {
  return getPublishedPosts().filter((p) => p.isFeatured);
}

/** A single post by id (or undefined). */
export function getPostById(id: string): MockPost | undefined {
  return mockPosts.find((p) => p.id === id);
}

/** Posts authored by a given user id. */
export function getPostsByAuthor(authorId: string): MockPost[] {
  return mockPosts.filter((p) => p.authorId === authorId);
}

/** Comments authored by a given user id, newest first. */
export function getCommentsByAuthor(authorId: string): MockComment[] {
  return mockComments
    .filter((c) => c.authorId === authorId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

/** All comments across the platform (for admin moderation). */
export function getAllComments(): MockComment[] {
  return [...mockComments].sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)
  );
}

/** Comments that need moderation (pending or rejected). */
export function getCommentsForModeration(): MockComment[] {
  return getAllComments().filter((c) => c.status !== "APPROVED");
}

/** All unique tags across published posts, with counts. */
export function getAllTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of getPublishedPosts()) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);
}

/** Format an ISO date as a human-readable relative-ish string. */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Compact "time ago" formatter for comment lists. */
export function timeAgo(iso: string): string {
  const diff = Date.now() - +new Date(iso);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

/** Estimate reading time in minutes from raw text. */
export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}
