---
description: Data fetching rules - server components only, via helper functions in /data that wrap Drizzle queries
applyTo: "**/*.{ts,tsx}"
---

# Data fetching instructions

All data fetching in this app MUST be done through **Server Components**, and in no other way.

## Rules

### Server Components only

- Fetch data in Server Components (async components, e.g. `page.tsx`, `layout.tsx`, and server-rendered child components) and pass the results down as props.
- Do NOT fetch data in Client Components (`"use client"`): no `useEffect` fetching, no SWR/React Query, no client-side `fetch` to read data.
- Do NOT create Route Handlers (`app/api/**/route.ts`) or Server Actions to read data for rendering.
- This app runs a Next.js version with breaking changes. Check `node_modules/next/dist/docs/` for data fetching and caching guidance before writing code.

### Helper functions in `/data`

- All database access lives in helper functions in the `/data` directory at the project root (e.g. `data/articles.ts`), organized by domain/entity.
- Helper functions are the ONLY place that wrap Drizzle ORM queries. They import `db` from `@/db` (see `db/index.ts`) and tables from `db/schema.ts`.
- Helpers must be called from Server Components. Do not call them from Client Components. Mark helper modules with `import "server-only"` so accidental client imports fail at build time.
- Give helpers explicit, typed parameters and return values (e.g. `getArticleById(id: number)`), and select only the columns needed.

### No direct database access in components

- Do NOT use Drizzle (`db`, `drizzle-orm` operators, `db.select()`, `db.query`, etc.) or raw SQL directly within Server Components, pages, or layouts. Always go through a `/data` helper.
- Do NOT use any other data access mechanism (other ORMs, raw SQL clients such as `@neondatabase/serverless` `sql` tags) outside `/data` helpers.

### User-scoped data

- Helpers returning user data must accept the Clerk `userId` (and `orgId` where relevant) as an argument and filter by it. The Server Component obtains it from `await auth()` (see `auth.instructions.md`); never trust a user ID from the client.

## Example

```ts
// data/articles.ts
import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";

export async function getArticlesByUser(userId: string) {
  return db
    .select()
    .from(articles)
    .where(eq(articles.userId, userId))
    .orderBy(desc(articles.createdAt));
}
```

```tsx
// app/articles/page.tsx (Server Component)
import { auth } from "@clerk/nextjs/server";
import { getArticlesByUser } from "@/data/articles";

export default async function ArticlesPage() {
  const { userId } = await auth.protect();
  const articles = await getArticlesByUser(userId);
  return <ArticleList articles={articles} />;
}
```
