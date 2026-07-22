# Prisma Press Backend — API Documentation

Comprehensive reference for all REST API endpoints exposed by the Prisma Press backend.
This document is intended for frontend developers integrating against this API.

---

## Table of Contents

- [Overview](#overview)
- [Base URL](#base-url)
- [Authentication](#authentication)
- [Standard Response Format](#standard-response-format)
- [Error Handling](#error-handling)
- [Data Models](#data-models)
- [Enums](#enums)
- [Auth Endpoints](#auth-endpoints)
  - [Login](#post-apiauthlogin)
  - [Refresh Token](#post-apiauthrefresh-token)
  - [Logout](#post-apiauthlogout)
- [User Endpoints](#user-endpoints)
  - [Register](#post-apiusersregister)
  - [Get My Profile](#get-apiusersme)
  - [Update My Profile](#put-apiusersmy-profile)
- [Post Endpoints](#post-endpoints)
  - [Create Post](#post-apiposts)
  - [Get All Posts](#get-apiposts)
  - [Get Post Stats](#get-apipostsstats)
  - [Get My Posts](#get-apipostsmy-posts)
  - [Get Post by ID](#get-apipostspostid)
  - [Update Post](#patch-apipostspostid)
  - [Delete Post](#delete-apipostspostid)
- [Comment Endpoints](#comment-endpoints)
  - [Create Comment](#post-apicomments)
  - [Get Comments by Author](#get-apicommentsauthorauthorid)
  - [Get Comment by ID](#get-apicommentscommentid)
  - [Update Comment](#patch-apicommentscommentid)
  - [Delete Comment](#delete-apicommentscommentid)
  - [Moderate Comment](#patch-apicommentscommentidmoderate)
- [Subscription Endpoints](#subscription-endpoints)
  - [Create Checkout Session](#post-apisubscriptioncreate-checkout)
  - [Get Subscription Status](#get-apisubscriptionstatus)
  - [Cancel Subscription](#post-apisubscriptioncancel)
  - [Stripe Webhook](#post-apisubscriptionwebhook)
- [Health Check](#health-check)

---

## Overview

The Prisma Press backend is an Express.js (v5) application written in TypeScript, using
Prisma as the ORM (PostgreSQL), JWT for authentication, and Stripe for subscription billing.

All routes are mounted under the `/api` prefix. The application exposes the following
route groups:

| Prefix              | Module         | Description                          |
| ------------------- | -------------- | ------------------------------------ |
| `/api/auth`         | Auth           | Login, logout, token refresh         |
| `/api/users`        | User           | Registration, profile management     |
| `/api/posts`        | Post           | Blog post CRUD + stats               |
| `/api/comments`     | Comment        | Comment CRUD + moderation           |
| `/api/subscription` | Subscription   | Stripe checkout, status, cancellation |
| `/api/subscription/webhook` | Webhook | Stripe webhook (raw body)            |

---

## Base URL

```
http://localhost:5000
```

The port defaults to `5000` (configurable via the `PORT` environment variable).

---

## Authentication

Authentication is JWT-based with **access tokens** and **refresh tokens**.

### How it works

1. The client logs in via [`POST /api/auth/login`](#post-apiauthlogin) and receives an
   `accessToken` and `refreshToken`. Both tokens are also set as **HTTP-only cookies**:
   - `access_token` — valid for **24 hours**
   - `refresh_token` — valid for **7 days**
2. For protected routes, the client must send a valid access token. The [`auth`](src/middlewares/auth.ts:22)
   middleware accepts the token in **either** of two ways:
   - `Authorization: Bearer <accessToken>` header (preferred), **or**
   - `access_token` cookie (fallback)
3. When the access token expires, call [`POST /api/auth/refresh-token`](#post-apiauthrefresh-token)
   using the `refresh_token` cookie to obtain a new access token.
4. Logout via [`POST /api/auth/logout`](#post-apiauthlogout) clears both cookies.

### Token payload

The JWT payload contains:

```json
{
  "userId": "uuid-string",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "USER"
}
```

### Roles

Access control is enforced via the [`auth(...requiredRoles)`](src/middlewares/auth.ts:22)
middleware. If roles are specified, the authenticated user must hold one of them.
See the [Enums](#enums) section for the `Role` values (`USER`, `ADMIN`).

### Auth requirements legend

Each endpoint below is tagged with one of:

| Tag              | Meaning                                                                 |
| ---------------- | ----------------------------------------------------------------------- |
| 🔓 Public        | No authentication required.                                             |
| 🔐 Authenticated | Any logged-in user (`USER` or `ADMIN`).                                 |
| 🔑 Admin only    | Requires the `ADMIN` role.                                              |

---

## Standard Response Format

All successful responses use the [`sendResponse`](src/utils/sendResponse.ts:16) helper
and follow this envelope:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Descriptive success message",
  "data": { },
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPage": 5
  }
}
```

- `data` — the response payload (object, array, or `null`).
- `meta` — **only present on paginated list endpoints**. Omitted on non-paginated responses.

---

## Error Handling

Errors are normalized by the [`globalErrorHandler`](src/middlewares/globalErrorHandler.ts:129)
middleware. The error response shape is:

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Human-readable error message",
  "error": "Error"
}
```

In **development** mode, two extra fields are included for debugging:

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Post not found!",
  "error": "AppError",
  "errorDetails": { },
  "stack": "Error stack trace..."
}
```

### Common error status codes

| Status | Cause                                                            |
| ------ | ---------------------------------------------------------------- |
| `400`  | Bad request, malformed JSON, validation failure, invalid input   |
| `401`  | Missing/invalid/expired token — "Please log in again"            |
| `403`  | Forbidden — insufficient role or not the resource owner           |
| `404`  | Resource not found                                               |
| `409`  | Unique constraint violation (e.g. duplicate email)               |
| `500`  | Internal server error                                            |

### Prisma error mapping

The backend maps Prisma error codes to HTTP status codes:

| Prisma Code | HTTP Status | Meaning                          |
| ----------- | ----------- | -------------------------------- |
| `P2002`     | `409`       | Unique constraint violation      |
| `P2003`     | `400`       | Foreign key constraint violation |
| `P2014`     | `400`       | Required relation violation      |
| `P2020`     | `400`       | Value out of range               |
| `P2021`     | `500`       | Table does not exist             |
| `P2022`     | `500`       | Column does not exist            |
| `P2025`     | `404`       | Record not found                 |

---

## Data Models

### User

| Field             | Type                          | Notes                                  |
| ----------------- | ----------------------------- | -------------------------------------- |
| `id`              | string (UUID)                 | Primary key                            |
| `name`            | string                        |                                        |
| `email`           | string                        | Unique                                 |
| `password`        | string                        | **Never returned in responses**        |
| `activeStatus`   | [`ActiveStatus`](#enums)       | Default `ACTIVE`                       |
| `role`            | [`Role`](#enums)              | Default `USER`                         |
| `stripeCustomerId` | string?                     | Unique; set after first checkout       |
| `createdAt`       | DateTime (ISO 8601)           |                                        |
| `updatedAt`       | DateTime (ISO 8601)           |                                        |
| `profile`         | [Profile](#profile)?          | Optional relation                     |
| `subscription`    | [Subscription](#subscription)? | Optional relation                      |

### Profile

| Field         | Type    | Notes                |
| ------------- | ------- | -------------------- |
| `id`          | string (UUID) | Primary key     |
| `profilePhoto` | string? |                      |
| `bio`         | string? |                      |
| `userId`      | string  | Unique FK to User    |
| `createdAt`   | DateTime (ISO 8601) |              |
| `updatedAt`   | DateTime (ISO 8601) |              |

### Post

| Field        | Type                    | Notes                              |
| ------------ | ----------------------- | ---------------------------------- |
| `id`         | string (UUID)           | Primary key                        |
| `title`      | string                  |                                    |
| `content`    | string                  |                                    |
| `thumbnail`  | string?                 |                                    |
| `isFeatured` | boolean                 | Default `false`                    |
| `status`     | [`PostStatus`](#enums)  | Default `DRAFT`                    |
| `tags`       | string[]                |                                    |
| `views`      | integer                 | Default `0`; incremented on fetch  |
| `authorId`   | string                  | FK to User                         |
| `isPremium`   | boolean                 | Default `false`                    |
| `createdAt`  | DateTime (ISO 8601)     |                                    |
| `updatedAt`  | DateTime (ISO 8601)     |                                    |
| `author`     | [User](#user)           | Relation (password omitted)        |
| `comments`   | [Comment](#comment)[]   | Relation                           |
| `_count`     | object                  | `{ comments: number }` on includes |

### Comment

| Field       | Type                        | Notes                       |
| ----------- | --------------------------- | --------------------------- |
| `id`        | string (UUID)               | Primary key                 |
| `content`   | string                      |                             |
| `authorId`  | string                      | FK to User                  |
| `postId`    | string                      | FK to Post                  |
| `status`    | [`CommentStatus`](#enums)   | Default `APPROVED` on create |
| `createdAt` | DateTime (ISO 8601)         |                             |
| `updatedAt` | DateTime (ISO 8601)         |                             |
| `post`      | [Post](#post)               | Relation (partial select)   |

### Subscription

| Field                     | Type                            | Notes                          |
| ------------------------- | ------------------------------- | ------------------------------ |
| `id`                      | string (UUID)                   | Primary key                    |
| `userId`                  | string                          | Unique FK to User              |
| `stripeCustomerId`        | string?                         | Set on checkout completion      |
| `stripeSubscriptionId`    | string?                         | Set on checkout completion      |
| `stripePriceId`           | string?                         |                                |
| `stripeCurrentPeriodEnd`  | DateTime?                       |                                |
| `currentPlanEnd`          | DateTime (ISO 8601)             |                                |
| `status`                  | [`SubscriptionStatus`](#enums)  | Default `ACTIVE`               |
| `createdAt`               | DateTime (ISO 8601)            |                                |
| `updatedAt`               | DateTime (ISO 8601)            |                                |
| `user`                    | object                          | `{ id, name, email }` on include |

---

## Enums

Defined in [`prisma/schema/enums.prisma`](prisma/schema/enums.prisma:1):

```prisma
enum ActiveStatus {
  ACTIVE
  INACTIVE
}

enum Role {
  USER
  ADMIN
}

enum PostStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum CommentStatus {
  PENDING
  APPROVED
  REJECTED
}

enum SubscriptionStatus {
  ACTIVE
  CANCELED
  EXPIRED
}
```

---

## Auth Endpoints

Base path: `/api/auth`

### `POST /api/auth/login`

Authenticate a user and receive access/refresh tokens. The tokens are also set as
HTTP-only cookies (`access_token`, `refresh_token`).

- **Auth:** 🔓 Public
- **Content-Type:** `application/json`

#### Request Body

| Field     | Type   | Required | Description         |
| --------- | ------ | -------- | ------------------- |
| `email`   | string | ✅ Yes   | User's email        |
| `password`| string | ✅ Yes   | User's plain password |

```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "User logged in successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

#### Cookies Set

| Cookie         | Max Age | Attributes                          |
| -------------- | ------- | ----------------------------------- |
| `access_token` | 24h     | `httpOnly`, `sameSite=none`         |
| `refresh_token`| 7 days  | `httpOnly`, `sameSite=none`         |

#### Errors

| Status | Message                          |
| ------ | -------------------------------- |
| `404`  | User not found (invalid email)   |
| `500`  | "Invalid password"               |

---

### `POST /api/auth/refresh-token`

Exchange a valid refresh token (from the `refresh_token` cookie) for a new access token.
The new access token is also set as the `access_token` cookie.

- **Auth:** 🔓 Public (uses the `refresh_token` cookie)
- **Request Body:** None

#### Cookies Required

| Cookie          | Description                          |
| --------------- | ------------------------------------ |
| `refresh_token` | The refresh token issued at login    |

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

#### Cookies Set

| Cookie         | Max Age | Attributes                          |
| -------------- | ------- | ----------------------------------- |
| `access_token` | 24h     | `httpOnly`, `sameSite=none`         |

#### Errors

| Status | Message                          |
| ------ | -------------------------------- |
| `401`  | "Invalid refresh token"          |
| `500`  | "User is not active"             |

---

### `POST /api/auth/logout`

Log out the authenticated user by clearing the auth cookies.

- **Auth:** 🔐 Authenticated
- **Request Body:** None

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "User logged out successfully",
  "data": null
}
```

#### Cookies Cleared

`access_token` and `refresh_token` are removed.

#### Errors

| Status | Message                                                            |
| ------ | ------------------------------------------------------------------ |
| `401`  | "You are not logged in. Please log in to access this resource."   |

---

## User Endpoints

Base path: `/api/users`

### `POST /api/users/register`

Register a new user. A [`Profile`](#profile) record is created alongside the user.

- **Auth:** 🔓 Public
- **Content-Type:** `application/json`

#### Request Body

| Field         | Type   | Required | Description                  |
| ------------- | ------ | -------- | ---------------------------- |
| `name`        | string | ✅ Yes   | Display name                 |
| `email`       | string | ✅ Yes   | Must be unique               |
| `password`    | string | ✅ Yes   | Plain text (hashed at rest)  |
| `profilePhoto`| string | ❌ No    | URL to profile photo         |

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "profilePhoto": "https://example.com/photo.png"
}
```

#### Success Response — `201 Created`

```json
{
  "success": true,
  "statusCode": 201,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "a1b2c3d4-...",
      "name": "John Doe",
      "email": "john@example.com",
      "activeStatus": "ACTIVE",
      "role": "USER",
      "stripeCustomerId": null,
      "createdAt": "2026-07-22T13:00:00.000Z",
      "updatedAt": "2026-07-22T13:00:00.000Z",
      "profile": {
        "id": "p1q2r3s4-...",
        "profilePhoto": "https://example.com/photo.png",
        "bio": null,
        "userId": "a1b2c3d4-...",
        "createdAt": "2026-07-22T13:00:00.000Z",
        "updatedAt": "2026-07-22T13:00:00.000Z"
      }
    }
  }
}
```

> **Note:** The `password` field is never included in the response.

#### Errors

| Status | Message                  |
| ------ | ------------------------ |
| `409`  | "User already exists"    |

---

### `GET /api/users/me`

Get the profile of the currently authenticated user.

- **Auth:** 🔐 Authenticated (`USER` or `ADMIN`)
- **Request Body:** None
- **Query Parameters:** None

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "User profile fetched successfully",
  "data": {
    "profile": {
      "id": "a1b2c3d4-...",
      "name": "John Doe",
      "email": "john@example.com",
      "activeStatus": "ACTIVE",
      "role": "USER",
      "stripeCustomerId": null,
      "createdAt": "2026-07-22T13:00:00.000Z",
      "updatedAt": "2026-07-22T13:00:00.000Z"
    }
  }
}
```

> **Note:** Despite the `profile` key name, this returns the **User** object (without
> `password`). It does **not** include the related [`Profile`](#profile) record.

#### Errors

| Status | Message            |
| ------ | ------------------ |
| `401`  | Not authenticated  |

---

### `PUT /api/users/my-profile`

Update the authenticated user's profile (name, email, profile photo, and bio).

- **Auth:** 🔐 Authenticated (`USER` or `ADMIN`)
- **Content-Type:** `application/json`

#### Request Body

All fields are optional; only provided fields are updated.

| Field         | Type   | Required | Description            |
| ------------- | ------ | -------- | ---------------------- |
| `name`        | string | ❌ No    | New display name       |
| `email`       | string | ❌ No    | New email (must be unique) |
| `profilePhoto`| string | ❌ No    | New profile photo URL  |
| `bio`         | string | ❌ No    | New bio text           |

```json
{
  "name": "Johnathan Doe",
  "email": "johnathan@example.com",
  "profilePhoto": "https://example.com/new-photo.png",
  "bio": "Full-stack developer & blogger."
}
```

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "User profile updated successfully",
  "data": {
    "updatedProfile": {
      "id": "a1b2c3d4-...",
      "name": "Johnathan Doe",
      "email": "johnathan@example.com",
      "activeStatus": "ACTIVE",
      "role": "USER",
      "stripeCustomerId": null,
      "createdAt": "2026-07-22T13:00:00.000Z",
      "updatedAt": "2026-07-22T13:30:00.000Z",
      "profile": {
        "id": "p1q2r3s4-...",
        "profilePhoto": "https://example.com/new-photo.png",
        "bio": "Full-stack developer & blogger.",
        "userId": "a1b2c3d4-...",
        "createdAt": "2026-07-22T13:00:00.000Z",
        "updatedAt": "2026-07-22T13:30:00.000Z"
      }
    }
  }
}
```

#### Errors

| Status | Message                              |
| ------ | ------------------------------------ |
| `401`  | Not authenticated                    |
| `409`  | Email already in use (unique violation) |

---

## Post Endpoints

Base path: `/api/posts`

### `POST /api/posts`

Create a new post. The authenticated user becomes the author.

- **Auth:** 🔐 Authenticated (`USER` or `ADMIN`)
- **Content-Type:** `application/json`

#### Request Body

| Field        | Type                | Required | Default   | Description                  |
| ------------ | ------------------- | -------- | --------- | ---------------------------- |
| `title`      | string              | ✅ Yes   | —         | Post title                   |
| `content`    | string              | ✅ Yes   | —         | Post body content            |
| `tags`       | string[]            | ✅ Yes   | —         | Array of tag strings         |
| `thumbnail`  | string              | ❌ No    | —         | Thumbnail image URL          |
| `isFeatured` | boolean             | ❌ No    | `false`   | Whether the post is featured |
| `status`     | [`PostStatus`](#enums) | ❌ No | `DRAFT`   | `DRAFT`, `PUBLISHED`, or `ARCHIVED` |

```json
{
  "title": "My First Post",
  "content": "This is the content of my first post.",
  "tags": ["typescript", "prisma"],
  "thumbnail": "https://example.com/thumb.png",
  "isFeatured": false,
  "status": "PUBLISHED"
}
```

#### Success Response — `201 Created`

```json
{
  "success": true,
  "statusCode": 201,
  "message": "Post Created SuccessFully",
  "data": {
    "id": "post-uuid-...",
    "title": "My First Post",
    "content": "This is the content of my first post.",
    "thumbnail": "https://example.com/thumb.png",
    "isFeatured": false,
    "status": "PUBLISHED",
    "tags": ["typescript", "prisma"],
    "views": 0,
    "authorId": "a1b2c3d4-...",
    "isPremium": false,
    "createdAt": "2026-07-22T13:00:00.000Z",
    "updatedAt": "2026-07-22T13:00:00.000Z"
  }
}
```

> **Note:** The created post is returned **without** the `author`/`comments` relations.

#### Errors

| Status | Message            |
| ------ | ------------------ |
| `401`  | Not authenticated  |

---

### `GET /api/posts`

Retrieve a paginated, filterable, sortable list of posts. Each post includes its
`author` (without password), `comments`, and a `_count.comments` field.

- **Auth:** 🔓 Public
- **Request Body:** None

#### Query Parameters

| Parameter   | Type    | Default     | Allowed Values                              | Description                          |
| ----------- | ------- | ----------- | ------------------------------------------- | ------------------------------------ |
| `search`    | string  | —           | Any string                                  | Case-insensitive search on `title` and `content` |
| `page`      | integer | `1`         | `> 0`                                       | Page number                          |
| `limit`     | integer | `10`        | `1`–`100`                                   | Items per page (capped at 100)       |
| `sortBy`    | string  | `createdAt` | `title`, `createdAt`, `updatedAt`, `views`  | Field to sort by                     |
| `sortOrder` | string  | `desc`      | `asc`, `desc`                               | Sort direction                       |
| `status`    | string  | —           | `DRAFT`, `PUBLISHED`, `ARCHIVED`            | Filter by post status                |
| `authorId`  | string  | —           | Any user UUID                               | Filter by author                     |
| `isFeatured`| string  | —           | `true`, `false`                            | Filter featured posts                |
| `tags`      | string  | —           | Comma-separated list                        | Filter posts containing any of these tags |

#### Example Request

```
GET /api/posts?search=prisma&page=1&limit=10&sortBy=createdAt&sortOrder=desc&status=PUBLISHED&tags=typescript,prisma
```

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Posts Retrieved Successfully",
  "data": [
    {
      "id": "post-uuid-...",
      "title": "Getting Started with Prisma",
      "content": "Prisma is a next-generation ORM...",
      "thumbnail": "https://example.com/thumb.png",
      "isFeatured": true,
      "status": "PUBLISHED",
      "tags": ["typescript", "prisma"],
      "views": 42,
      "authorId": "a1b2c3d4-...",
      "isPremium": false,
      "createdAt": "2026-07-22T13:00:00.000Z",
      "updatedAt": "2026-07-22T13:00:00.000Z",
      "author": {
        "id": "a1b2c3d4-...",
        "name": "John Doe",
        "email": "john@example.com",
        "activeStatus": "ACTIVE",
        "role": "USER",
        "stripeCustomerId": null,
        "createdAt": "2026-07-22T13:00:00.000Z",
        "updatedAt": "2026-07-22T13:00:00.000Z"
      },
      "comments": [],
      "_count": {
        "comments": 0
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPage": 1
  }
}
```

---

### `GET /api/posts/stats`

Retrieve aggregate statistics about posts and comments. Useful for dashboards.

- **Auth:** 🔓 Public
- **Request Body:** None
- **Query Parameters:** None

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Post stats retrieved successfully",
  "data": {
    "totalPosts": 120,
    "totalPublishedPosts": 95,
    "totalDraftPosts": 20,
    "totalArchivedPosts": 5,
    "totalComments": 340,
    "totalApprovedComments": 300,
    "totalRejectedComments": 40,
    "totalPostViews": 15200
  }
}
```

---

### `GET /api/posts/my-posts`

Retrieve a paginated list of posts authored by the authenticated user. Supports the
same query parameters as [`GET /api/posts`](#get-apiposts) (the `authorId` is forced
to the current user).

- **Auth:** 🔐 Authenticated (`USER` or `ADMIN`)
- **Request Body:** None

#### Query Parameters

Same as [`GET /api/posts`](#get-apiposts) **except** `authorId` (which is overridden
by the authenticated user's id).

#### Example Request

```
GET /api/posts/my-posts?status=DRAFT&sortBy=updatedAt&sortOrder=desc
```

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "My Posts retrieved successfuly",
  "data": [
    {
      "id": "post-uuid-...",
      "title": "Draft Post",
      "content": "Work in progress...",
      "thumbnail": null,
      "isFeatured": false,
      "status": "DRAFT",
      "tags": [],
      "views": 0,
      "authorId": "a1b2c3d4-...",
      "isPremium": false,
      "createdAt": "2026-07-22T13:00:00.000Z",
      "updatedAt": "2026-07-22T13:00:00.000Z",
      "author": { },
      "comments": [],
      "_count": { "comments": 0 }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPage": 1
  }
}
```

#### Errors

| Status | Message            |
| ------ | ------------------ |
| `401`  | Not authenticated  |

---

### `GET /api/posts/:postId`

Retrieve a single post by ID. **This endpoint increments the post's `views` counter**
each time it is called (the returned `views` reflects the incremented value).

The response includes the `author` (without password), **only `APPROVED` comments**
(ordered by `createdAt` descending), and `_count.comments` (total comment count).

- **Auth:** 🔓 Public
- **Request Body:** None

#### Path Parameters

| Parameter | Type   | Required | Description       |
| --------- | ------ | -------- | ----------------- |
| `postId`  | string | ✅ Yes   | UUID of the post  |

#### Example Request

```
GET /api/posts/post-uuid-...
```

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Post retrieved successfuly",
  "data": {
    "id": "post-uuid-...",
    "title": "Getting Started with Prisma",
    "content": "Prisma is a next-generation ORM...",
    "thumbnail": "https://example.com/thumb.png",
    "isFeatured": true,
    "status": "PUBLISHED",
    "tags": ["typescript", "prisma"],
    "views": 43,
    "authorId": "a1b2c3d4-...",
    "isPremium": false,
    "createdAt": "2026-07-22T13:00:00.000Z",
    "updatedAt": "2026-07-22T13:00:00.000Z",
    "author": {
      "id": "a1b2c3d4-...",
      "name": "John Doe",
      "email": "john@example.com",
      "activeStatus": "ACTIVE",
      "role": "USER",
      "stripeCustomerId": null,
      "createdAt": "2026-07-22T13:00:00.000Z",
      "updatedAt": "2026-07-22T13:00:00.000Z"
    },
    "comments": [
      {
        "id": "comment-uuid-...",
        "content": "Great post!",
        "authorId": "user-uuid-...",
        "postId": "post-uuid-...",
        "status": "APPROVED",
        "createdAt": "2026-07-22T14:00:00.000Z",
        "updatedAt": "2026-07-22T14:00:00.000Z"
      }
    ],
    "_count": {
      "comments": 1
    }
  }
}
```

#### Errors

| Status | Message          |
| ------ | ---------------- |
| `404`  | "Post not found!" |

---

### `PATCH /api/posts/:postId`

Update an existing post. Only the **author** or an **admin** can update a post.
All body fields are optional.

- **Auth:** 🔐 Authenticated (`USER` or `ADMIN`) — must be the author or admin
- **Content-Type:** `application/json`

#### Path Parameters

| Parameter | Type   | Required | Description       |
| --------- | ------ | -------- | ----------------- |
| `postId`  | string | ✅ Yes   | UUID of the post  |

#### Request Body

All fields are optional.

| Field        | Type                    | Description                  |
| ------------ | ----------------------- | ---------------------------- |
| `title`      | string                  | New title                    |
| `content`    | string                  | New content                  |
| `thumbnail`  | string                  | New thumbnail URL            |
| `isFeatured` | boolean                 | New featured flag            |
| `status`     | [`PostStatus`](#enums)  | New status                   |
| `tags`       | string[]                | New tags array               |

```json
{
  "title": "Updated Title",
  "status": "PUBLISHED",
  "tags": ["typescript", "prisma", "orm"]
}
```

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Post updated successfully",
  "data": {
    "id": "post-uuid-...",
    "title": "Updated Title",
    "content": "Prisma is a next-generation ORM...",
    "thumbnail": "https://example.com/thumb.png",
    "isFeatured": true,
    "status": "PUBLISHED",
    "tags": ["typescript", "prisma", "orm"],
    "views": 43,
    "authorId": "a1b2c3d4-...",
    "isPremium": false,
    "createdAt": "2026-07-22T13:00:00.000Z",
    "updatedAt": "2026-07-22T15:00:00.000Z",
    "author": { },
    "comments": []
  }
}
```

#### Errors

| Status | Message                              |
| ------ | ------------------------------------ |
| `401`  | Not authenticated                    |
| `403`  | "You are not the owner of this post!" |
| `404`  | "Post not found!"                    |

---

### `DELETE /api/posts/:postId`

Delete a post. Only the **author** or an **admin** can delete a post. Deleting a post
also cascades to delete its comments.

- **Auth:** 🔐 Authenticated (`USER` or `ADMIN`) — must be the author or admin
- **Request Body:** None

#### Path Parameters

| Parameter | Type   | Required | Description       |
| --------- | ------ | -------- | ----------------- |
| `postId`  | string | ✅ Yes   | UUID of the post  |

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Post deleted successfully",
  "data": null
}
```

#### Errors

| Status | Message                              |
| ------ | ------------------------------------ |
| `401`  | Not authenticated                    |
| `403`  | "You are not the owner of this post!" |
| `404`  | "Post not found!"                    |

---

## Comment Endpoints

Base path: `/api/comments`

### `POST /api/comments`

Create a comment on a post. New comments are created with `status: APPROVED` by default.

- **Auth:** 🔐 Authenticated (`USER` or `ADMIN`)
- **Content-Type:** `application/json`

#### Request Body

| Field     | Type   | Required | Description                          |
| --------- | ------ | -------- | ------------------------------------ |
| `content` | string | ✅ Yes   | Comment text                         |
| `postId`  | string | ✅ Yes   | UUID of the post being commented on  |

```json
{
  "content": "Great article!",
  "postId": "post-uuid-..."
}
```

#### Success Response — `201 Created`

```json
{
  "success": true,
  "statusCode": 201,
  "message": "Comment created successfully",
  "data": {
    "id": "comment-uuid-...",
    "content": "Great article!",
    "authorId": "a1b2c3d4-...",
    "postId": "post-uuid-...",
    "status": "APPROVED",
    "createdAt": "2026-07-22T14:00:00.000Z",
    "updatedAt": "2026-07-22T14:00:00.000Z"
  }
}
```

#### Errors

| Status | Message            |
| ------ | ------------------ |
| `401`  | Not authenticated  |
| `404`  | "Post not found!"  |

---

### `GET /api/comments/author/:authorId`

Retrieve all comments authored by a specific user, ordered by `createdAt` descending.
Each comment includes a partial `post` object (`id`, `title`).

- **Auth:** 🔓 Public
- **Request Body:** None

#### Path Parameters

| Parameter  | Type   | Required | Description            |
| ---------- | ------ | -------- | ---------------------- |
| `authorId` | string | ✅ Yes   | UUID of the author     |

#### Example Request

```
GET /api/comments/author/a1b2c3d4-...
```

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Comments retrieved successfully",
  "data": [
    {
      "id": "comment-uuid-...",
      "content": "Great article!",
      "authorId": "a1b2c3d4-...",
      "postId": "post-uuid-...",
      "status": "APPROVED",
      "createdAt": "2026-07-22T14:00:00.000Z",
      "updatedAt": "2026-07-22T14:00:00.000Z",
      "post": {
        "id": "post-uuid-...",
        "title": "Getting Started with Prisma"
      }
    }
  ]
}
```

#### Errors

| Status | Message                  |
| ------ | ------------------------ |
| `400` | "Author Id Required In Params" |

---

### `GET /api/comments/:commentId`

Retrieve a single comment by ID. Includes a partial `post` object (`id`, `title`, `views`).

- **Auth:** 🔓 Public
- **Request Body:** None

#### Path Parameters

| Parameter   | Type   | Required | Description          |
| ----------- | ------ | -------- | -------------------- |
| `commentId` | string | ✅ Yes   | UUID of the comment  |

#### Example Request

```
GET /api/comments/comment-uuid-...
```

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Comment retrieved successfully",
  "data": {
    "id": "comment-uuid-...",
    "content": "Great article!",
    "authorId": "a1b2c3d4-...",
    "postId": "post-uuid-...",
    "status": "APPROVED",
    "createdAt": "2026-07-22T14:00:00.000Z",
    "updatedAt": "2026-07-22T14:00:00.000Z",
    "post": {
      "id": "post-uuid-...",
      "title": "Getting Started with Prisma",
      "views": 43
    }
  }
}
```

#### Errors

| Status | Message              |
| ------ | -------------------- |
| `404`  | "Comment not found!" |

---

### `PATCH /api/comments/:commentId`

Update a comment's content. Only the **author** of the comment can update it.

- **Auth:** 🔐 Authenticated (`USER` or `ADMIN`) — must be the comment author
- **Content-Type:** `application/json`

#### Path Parameters

| Parameter   | Type   | Required | Description          |
| ----------- | ------ | -------- | -------------------- |
| `commentId` | string | ✅ Yes   | UUID of the comment  |

#### Request Body

| Field     | Type   | Required | Description      |
| --------- | ------ | -------- | ---------------- |
| `content` | string | ✅ Yes   | New comment text |

```json
{
  "content": "Updated comment text!"
}
```

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Comment updated successfully",
  "data": {
    "id": "comment-uuid-...",
    "content": "Updated comment text!",
    "authorId": "a1b2c3d4-...",
    "postId": "post-uuid-...",
    "status": "APPROVED",
    "createdAt": "2026-07-22T14:00:00.000Z",
    "updatedAt": "2026-07-22T14:30:00.000Z"
  }
}
```

#### Errors

| Status | Message                                |
| ------ | -------------------------------------- |
| `401`  | Not authenticated                      |
| `403`  | "You are not the owner of this comment!" |
| `404`  | "Comment not found!"                   |

---

### `DELETE /api/comments/:commentId`

Delete a comment. Only the **author** of the comment can delete it.

- **Auth:** 🔐 Authenticated (`USER` or `ADMIN`) — must be the comment author
- **Request Body:** None

#### Path Parameters

| Parameter   | Type   | Required | Description          |
| ----------- | ------ | -------- | -------------------- |
| `commentId` | string | ✅ Yes   | UUID of the comment  |

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Comment deleted successfully",
  "data": null
}
```

#### Errors

| Status | Message                                |
| ------ | -------------------------------------- |
| `401`  | Not authenticated                      |
| `403`  | "You are not the owner of this comment!" |
| `404`  | "Comment not found!"                   |

---

### `PATCH /api/comments/:commentId/moderate`

Moderate a comment by changing its status. **Admin only.** This is used to approve,
reject, or mark comments as pending.

- **Auth:** 🔑 Admin only (`ADMIN`)
- **Content-Type:** `application/json`

#### Path Parameters

| Parameter   | Type   | Required | Description          |
| ----------- | ------ | -------- | -------------------- |
| `commentId` | string | ✅ Yes   | UUID of the comment  |

#### Request Body

| Field    | Type                      | Required | Description                              |
| -------- | ------------------------- | -------- | ---------------------------------------- |
| `status` | [`CommentStatus`](#enums) | ✅ Yes   | `PENDING`, `APPROVED`, or `REJECTED`     |

```json
{
  "status": "REJECTED"
}
```

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Comment moderated successfully",
  "data": {
    "id": "comment-uuid-...",
    "content": "Great article!",
    "authorId": "a1b2c3d4-...",
    "postId": "post-uuid-...",
    "status": "REJECTED",
    "createdAt": "2026-07-22T14:00:00.000Z",
    "updatedAt": "2026-07-22T15:00:00.000Z"
  }
}
```

#### Errors

| Status | Message                              |
| ------ | ------------------------------------ |
| `401`  | Not authenticated                    |
| `403`  | Forbidden (not an admin)             |
| `400`  | "Comment is already {status}"        |
| `404`  | "Comment not found!"                 |

---

## Subscription Endpoints

Base path: `/api/subscription`

The subscription module integrates with **Stripe** for recurring billing. The flow is:

1. User calls [`POST /api/subscription/create-checkout`](#post-apisubscriptioncreate-checkout)
   to get a Stripe-hosted Checkout URL.
2. After payment, Stripe sends a webhook to
   [`POST /api/subscription/webhook`](#post-apisubscriptionwebhook), which creates/updates
   the local [`Subscription`](#subscription) record.
3. The frontend can poll [`GET /api/subscription/status`](#get-apisubscriptionstatus) to
   check the current subscription state.
4. The user can cancel via [`POST /api/subscription/cancel`](#post-apisubscriptioncancel)
   (cancellation takes effect at the end of the billing period).

### `POST /api/subscription/create-checkout`

Create a Stripe Checkout Session for a monthly subscription. Returns a hosted Checkout
URL the frontend should redirect the user to.

- **Auth:** 🔐 Authenticated (`USER` or `ADMIN`)
- **Request Body:** None (uses the authenticated user's id and email)

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Checkout session created successfully",
  "data": {
    "url": "https://checkout.stripe.com/c/pay/cs_test_...",
    "sessionId": "cs_test_..."
  }
}
```

> **Note:** The `success_url` redirects to `{APP_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`
> and `cancel_url` redirects to `{APP_URL}/subscription/cancel`.

#### Errors

| Status | Message                                  |
| ------ | ---------------------------------------- |
| `401`  | Not authenticated                        |
| `400`  | "You already have an active subscription." |

---

### `GET /api/subscription/status`

Retrieve the current subscription record for the authenticated user. Returns `null` in
`data` if the user has no subscription.

- **Auth:** 🔐 Authenticated (`USER` or `ADMIN`)
- **Request Body:** None

#### Success Response — `200 OK` (with subscription)

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Subscription status retrieved successfully",
  "data": {
    "id": "sub-uuid-...",
    "userId": "a1b2c3d4-...",
    "stripeCustomerId": "cus_...",
    "stripeSubscriptionId": "sub_...",
    "stripePriceId": "price_...",
    "stripeCurrentPeriodEnd": "2026-08-22T13:00:00.000Z",
    "currentPlanEnd": "2026-08-22T13:00:00.000Z",
    "status": "ACTIVE",
    "createdAt": "2026-07-22T13:00:00.000Z",
    "updatedAt": "2026-07-22T13:00:00.000Z",
    "user": {
      "id": "a1b2c3d4-...",
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

#### Success Response — `200 OK` (no subscription)

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Subscription status retrieved successfully",
  "data": null
}
```

#### Errors

| Status | Message            |
| ------ | ------------------ |
| `401`  | Not authenticated  |

---

### `POST /api/subscription/cancel`

Cancel the authenticated user's subscription at the end of the current billing period.
The user retains access until `currentPlanEnd`. Stripe will later fire a
`customer.subscription.deleted` webhook that sets the local status to `CANCELED`.

- **Auth:** 🔐 Authenticated (`USER` or `ADMIN`)
- **Request Body:** None

#### Success Response — `200 OK`

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Subscription will be canceled at the end of the current billing period.",
  "data": {
    "currentPlanEnd": "2026-08-22T13:00:00.000Z"
  }
}
```

#### Errors

| Status | Message                                    |
| ------ | ------------------------------------------ |
| `401`  | Not authenticated                          |
| `404`  | "No active subscription found to cancel."  |

---

### `POST /api/subscription/webhook`

Stripe webhook receiver. This endpoint is **mounted before `express.json()`** so the
raw request body is available for Stripe signature verification.

- **Auth:** 🔓 Public (verified via Stripe signature)
- **Content-Type:** `application/json` (raw body)

#### Headers

| Header             | Required | Description                              |
| ------------------ | -------- | ---------------------------------------- |
| `stripe-signature` | ✅ Yes   | Stripe webhook signature for verification |

#### Request Body

The raw Stripe event payload (sent by Stripe — do not construct manually).

#### Success Response — `200 OK`

```json
{
  "received": true
}
```

#### Error Response — `400 Bad Request` (signature failure)

```
Webhook Error: <error message>
```

#### Error Response — `500 Internal Server Error` (handling failure)

```json
{
  "received": false
}
```

#### Handled Event Types

| Event Type                          | Action                                            |
| ----------------------------------- | ------------------------------------------------- |
| `checkout.session.completed`        | Creates the local subscription record (if paid)   |
| `customer.subscription.updated`     | Refreshes period end + status                     |
| `customer.subscription.deleted`     | Marks subscription as `CANCELED`                  |
| `invoice.paid`                      | Refreshes period end on renewal                   |

> **Note:** This endpoint is for Stripe only. Frontend developers do not call it
> directly. It must be registered with Stripe's webhook dashboard (use
> `npm run stripe:webhook` for local testing, which forwards to
> `localhost:5000/api/subscription/webhook`).

---

## Health Check

### `GET /`

Simple health check endpoint.

- **Auth:** 🔓 Public

#### Success Response — `200 OK`

```
Hello World!
```

> **Note:** This returns plain text, not JSON.

---

## Quick Reference Table

| Method   | Endpoint                                  | Auth           | Description                          |
| -------- | ----------------------------------------- | -------------- | ------------------------------------ |
| `POST`   | `/api/auth/login`                         | 🔓 Public      | Login and receive tokens             |
| `POST`   | `/api/auth/refresh-token`                 | 🔓 Public      | Refresh access token                 |
| `POST`   | `/api/auth/logout`                        | 🔐 Auth        | Logout (clear cookies)               |
| `POST`   | `/api/users/register`                    | 🔓 Public      | Register a new user                  |
| `GET`    | `/api/users/me`                           | 🔐 Auth        | Get current user's profile           |
| `PUT`    | `/api/users/my-profile`                   | 🔐 Auth        | Update current user's profile        |
| `POST`   | `/api/posts`                              | 🔐 Auth        | Create a post                        |
| `GET`    | `/api/posts`                              | 🔓 Public      | List posts (paginated/filtered)      |
| `GET`    | `/api/posts/stats`                        | 🔓 Public      | Get aggregate post/comment stats     |
| `GET`    | `/api/posts/my-posts`                     | 🔐 Auth        | List current user's posts            |
| `GET`    | `/api/posts/:postId`                      | 🔓 Public      | Get a single post (increments views) |
| `PATCH`  | `/api/posts/:postId`                      | 🔐 Auth*       | Update a post (author/admin)         |
| `DELETE`| `/api/posts/:postId`                      | 🔐 Auth*       | Delete a post (author/admin)         |
| `POST`   | `/api/comments`                           | 🔐 Auth        | Create a comment                     |
| `GET`    | `/api/comments/author/:authorId`         | 🔓 Public      | List comments by author              |
| `GET`    | `/api/comments/:commentId`               | 🔓 Public      | Get a single comment                 |
| `PATCH`  | `/api/comments/:commentId`                | 🔐 Auth*       | Update a comment (author only)       |
| `DELETE`| `/api/comments/:commentId`                | 🔐 Auth*       | Delete a comment (author only)       |
| `PATCH`  | `/api/comments/:commentId/moderate`       | 🔑 Admin       | Moderate a comment (admin only)      |
| `POST`   | `/api/subscription/create-checkout`      | 🔐 Auth        | Create Stripe checkout session       |
| `GET`    | `/api/subscription/status`               | 🔐 Auth        | Get subscription status              |
| `POST`   | `/api/subscription/cancel`               | 🔐 Auth        | Cancel subscription at period end    |
| `POST`   | `/api/subscription/webhook`              | 🔓 Public†     | Stripe webhook (signature verified)  |
| `GET`    | `/`                                       | 🔓 Public      | Health check (plain text)            |

> **\*** Requires the authenticated user to be the resource owner (or an admin for posts).
>
> **†** Verified via Stripe webhook signature, not JWT.

---

## Frontend Integration Notes

### Cookies & CORS

- The backend sets `cors({ origin: config.app_url, credentials: true })`, so the
  frontend **must** send credentials with requests:
  - `fetch(url, { credentials: "include" })`
  - `axios.defaults.withCredentials = true`
- The `APP_URL` environment variable on the backend must match the frontend's origin.
- Tokens are stored in **HTTP-only cookies**, so the frontend cannot read them via
  JavaScript. The frontend should rely on the cookies being sent automatically, **or**
  use the `Authorization: Bearer <token>` header with the `accessToken` returned from
  the login response body.

### Token Refresh Strategy

1. On app load, attempt an authenticated request (e.g. `GET /api/users/me`).
2. If it returns `401`, call `POST /api/auth/refresh-token` (the `refresh_token`
   cookie is sent automatically).
3. If refresh succeeds, retry the original request.
4. If refresh also fails (`401`), redirect the user to the login page.

### Pagination

Paginated endpoints (`GET /api/posts`, `GET /api/posts/my-posts`) return a `meta`
object with `page`, `limit`, `total`, and `totalPage`. Use these to build pagination
controls. The `limit` is capped at `100`.

### Post Views Side Effect

Calling [`GET /api/posts/:postId`](#get-apipostspostid) **increments the view count**
server-side. Avoid calling it repeatedly in tight loops (e.g. on every re-render) if
accurate view counts matter.

### Subscription Flow

The subscription is **not** active immediately after the checkout session is created.
The local [`Subscription`](#subscription) record is only created when Stripe confirms
payment via the webhook. After redirecting back from Stripe Checkout, the frontend
should poll [`GET /api/subscription/status`](#get-apisubscriptionstatus) until it
returns a non-null `data` object (or implement a small delay before checking).
