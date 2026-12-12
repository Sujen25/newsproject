---
description: Data mutation rules - Server Actions only, strictly typed and zod-validated, calling helper functions in /data that wrap Drizzle queries
applyTo: "**/*.{ts,tsx}"
---

# Data mutation instructions

All data mutations (create, update, delete) in this app MUST be done through **Server Actions**, and in no other way.

## Rules

### Server Actions only

- Do NOT mutate data via Route Handlers (`app/api/**/route.ts`), client-side `fetch`, or from Server Components during render.
- Server Actions are called from **Client Components** (`"use client"`), e.g. from event handlers, `useTransition`, or form submit handlers built with shadcn/ui (see `ui.instructions.md`).
- Place Server Actions in colocated `actions.ts` files (e.g. `app/articles/actions.ts`) marked with `"use server"` at the top of the file.
- This app runs a Next.js version with breaking changes. Check `node_modules/next/dist/docs/` for Server Actions/Functions and revalidation guidance before writing  code.

### Strictly typed arguments

- Server Action parameters MUST have explicit, strict TypeScript types (e.g. `{ title: string; articleId: number }`).
- Do NOT use the `FormData` type (or `unknown`/`any`) as a parameter type. Client Components collect form values and pass a typed object to the action.
- Derive the parameter type from the zod schema: `type Input = z.infer<typeof schema>`.

### Validate all input with zod

- Every Server Action MUST validate ALL data it receives with **zod** before doing anything else with it, even though the arguments are typed. TypeScript types are not enforced at runtime, and Server Actions are public endpoints.
- Define the schema next to the action (or in a shared module) and use `schema.safeParse(input)`; return a typed error result when validation fails rather than proceeding.
- Never trust IDs or ownership information from the client: the `userId` (and `orgId`) comes from `await auth()` on the server (see `auth.instructions.md`), not from the arguments.

### Auth

- Each Server Action MUST check auth at the very start, before validation or any mutation: `const { userId } = await auth.protect();` (see `auth.instructions.md`).

### Database access only via `/data` helpers

- Server Actions MUST NOT run raw SQL or interact with Drizzle directly: no `db`, no `drizzle-orm` operators, no `db.insert()/update()/delete()`, no `@neondatabase/serverless` `sql` tags, and no imports from `@/db` in action files.
- Server Actions call mutation helper functions in the `/data` directory at the project root (e.g. `data/articles.ts`), which wrap the Drizzle ORM queries (see `data-fetching.instructions.md` for helper conventions: `import "server-only"`, explicit typed params and return values).
- Helpers accept `userId` and scope their `where` clauses by it so users can only mutate their own data.

### After mutating

- Revalidate affected data with the appropriate Next.js mechanism (e.g. `revalidatePath` / `revalidateTag`, verified against the installed version's docs) from the Server Action, not from the helper.

## Example

```ts
// data/articles.ts
import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";

export async function updateArticleTitle(
  userId: string,
  articleId: number,
  title: string,
) {
  return db
    .update(articles)
    .set({ title })
    .where(and(eq(articles.id, articleId), eq(articles.userId, userId)))
    .returning({ id: articles.id });
}
```

```ts
// app/articles/actions.ts
"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { updateArticleTitle } from "@/data/articles";

const updateTitleSchema = z.object({
  articleId: z.number().int().positive(),
  title: z.string().trim().min(1).max(200),
});

type UpdateTitleInput = z.infer<typeof updateTitleSchema>;

export async function updateTitleAction(input: UpdateTitleInput) {
  const { userId } = await auth.protect();

  const parsed = updateTitleSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: "Invalid input" };
  }

  const { articleId, title } = parsed.data;
  await updateArticleTitle(userId, articleId, title);
  revalidatePath("/articles");
  return { success: true as const };
}
```

```tsx
// components/edit-title-form.tsx (Client Component)
"use client";

import { useTransition } from "react";
import { updateTitleAction } from "@/app/articles/actions";

// Collect values in state/handlers, then call the action with a typed object:
// startTransition(() => updateTitleAction({ articleId, title }));
```
