---
description: Auth rules - all authentication is handled exclusively by Clerk
applyTo: "**/*.{ts,tsx}"
---

# Auth instructions (Clerk)

All authentication and authorization in this app is handled via **Clerk** (`@clerk/nextjs`). Auth MUST NOT be handled any other way: no NextAuth/Auth.js, Better Auth, Neon Auth, Supabase Auth, custom JWT/session/cookie logic, hand-rolled password handling, or homemade login/sign-up forms that bypass Clerk.

## Required workflow

- Before generating ANY Clerk-related code (middleware/proxy, `auth()`, `currentUser()`, hooks, `<Show>`, Server Actions, Route Handlers, caching, webhooks, etc.), load the `clerk-nextjs-patterns` skill (`.agents/skills/clerk-nextjs-patterns/SKILL.md`) and follow it. Read the matching file in its `references/` folder for the task at hand. The skill is the source of truth.
- For initial setup or install questions use the `clerk-setup` skill; for custom sign-in/sign-up flows and appearance use `clerk-custom-ui`; for organizations/RBAC use `clerk-orgs`; for webhooks use `clerk-webhooks`; for tests use `clerk-testing`.
- This app runs a Next.js version with breaking changes. Check `node_modules/next/dist/docs/` before writing Next.js code.
- Check the installed `@clerk/nextjs` version in `package.json` (currently v7, "Core 3") and don't use Core 2 patterns.

## Rules

### Server vs client

- Server: `await auth()` (always `await`) or `await currentUser()` from `@clerk/nextjs/server`.
- Client: `useAuth()`, `useUser()`, `useSession()` from `@clerk/nextjs`, only in `"use client"` components.
- Never mix the two. Use `isAuthenticated` from `auth()` instead of `!!userId`.
- Conditional UI uses `<Show when="signed-in" | "signed-out" | {{ role / permission / feature / plan }}>`, not `<SignedIn>`/`<SignedOut>`/`<Protect>`.

### Route protection

- `proxy.ts` (Next.js 16; not `middleware.ts`) contains a **bare** `clerkMiddleware()`. Keep the matcher covering `/api(.*)` and `/trpc(.*)`.
- Do NOT use `createRouteMatcher` (deprecated in `@clerk/nextjs` 7). Don't add it to new code.
- Protect each resource individually: call `await auth.protect()` in every protected page, Route Handler, and Server Action/Function. Never rely on the proxy alone.
- Server Actions must check auth at the very start, before any mutation.
- API routes return **401** when not signed in and **403** when signed in without permission.

### Cache Components / Suspense

- `auth()`, `currentUser()`, and server-rendered `<Show>` read request data: wrap them in `<Suspense>` as close to the auth-dependent UI as possible. Keep `<ClerkProvider>` and static layout outside the boundary.
- A page gated by `auth.protect()` / `redirectToSignIn()` / `redirect()` stays as is; add a `loading.tsx` beside it.
- Wrap catch-all `<SignIn />`, `<SignUp />`, `<UserProfile />`, `<OrganizationProfile />` pages in `<Suspense>`.
- Never call `auth()` inside `'use cache'`. Read `userId` outside and pass it in as an argument so it is part of the cache key.

### Data and secrets

- Scope all user data queries by the Clerk `userId` (and `orgId` where relevant) obtained from `auth()` on the server. Never trust a user ID sent from the client.
- Keep `CLERK_SECRET_KEY` server-only and out of source control; only `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` may be public. Use `.env.local`.
- To sync Clerk users/orgs to a database, use Clerk webhooks verified with `verifyWebhook` (see `clerk-webhooks`); don't create a parallel user/auth system.
- External APIs needing a token use `getToken()` from Clerk, with null checks.

### UI

- Use Clerk's prebuilt components (`<SignIn />`, `<SignUp />`, `<UserButton />`, etc.) where possible. Any surrounding UI must follow `ui.instructions.md` (shadcn/ui). Custom sign-in flows must use Clerk hooks (`useSignIn`, `useSignUp`) per `clerk-custom-ui`, with shadcn components for the form.
