# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Pharmbrella is a B2B sales enablement app for pharmaceutical reps and the clinics they serve. This is a production-bound real business — treat it accordingly.

**Stack:** Next.js 15 App Router, TypeScript, Tailwind CSS, shadcn/ui, Supabase (Postgres + Auth + RLS).

## Working Style

- Before any non-trivial change, explain in plain English what you'll do and why, then wait for confirmation.
- For multi-file changes, list every file you'll touch before starting.
- After completing a task, summarize what changed and what should be manually tested in the browser.
- **Never modify the database schema or RLS policies without explicit approval — these are security-critical.**
- Prefer small, reviewable changes over sweeping rewrites.
- Match the existing code style and patterns already in the repo.

## User Context

- The user can read TypeScript but not fluently. Explain non-obvious code in comments or in chat.
- The goal is to learn as we go, not just ship code that isn't understood.

## What's Next (from README)

Clinic CRUD forms, product management, analytics charts, invite generation UI.

---

## Commands

```bash
npm run dev       # Start dev server (Turbopack) at http://localhost:3000
npm run build     # Production build
npm run lint      # ESLint
```

There is no test suite configured yet.

To regenerate Supabase TypeScript types after schema changes:
```bash
npx supabase gen types typescript --linked > src/types/database.ts
```

To apply database migrations:
```bash
npx supabase db push
```

## Architecture

### Two-role system

There are exactly two roles: `rep` and `clinic_user`. Role is stored in `profiles.role` and enforced at three layers:

1. **Database** — RLS policies on every table restrict reads/writes by `auth.uid()` and the helper functions `current_user_role()`, `current_user_clinic_id()`, `clinic_rep_id()`.
2. **Middleware** (`src/middleware.ts`) — Refreshes the session via `updateSession()`, then checks the profile role to redirect users to the correct dashboard and block cross-role route access.
3. **Server components** — `requireRole(role)` in `src/lib/auth.ts` re-validates on every page load.

### Route groups

```
src/app/
  (auth)/              # Public: /login, /signup, /signup/invite/[token]
  (rep)/               # Protected rep routes: /dashboard, /clinics, /clinics/[id], /products, /analytics
  (clinic)/            # Protected clinic routes: /clinic/dashboard, /clinic/catalog, /clinic/orders
```

Each route group has its own `layout.tsx` with role-appropriate navigation.

### Supabase client pattern

Three separate client factories are used — never mix them:

| File | Used in |
|------|---------|
| `src/lib/supabase/client.ts` | Client components (`"use client"`) |
| `src/lib/supabase/server.ts` | Server components, Server Actions, Route Handlers |
| `src/lib/supabase/middleware.ts` | `src/middleware.ts` only |

### Server Actions

All mutations go through Server Actions in `src/lib/auth-actions.ts` (auth) and future `src/lib/actions/` files. Actions return `ActionResult<T>` from `src/lib/actions.ts` — a discriminated union `{ ok: true, data: T } | { ok: false, error: string }`.

### Database schema

Core tables: `profiles`, `clinics`, `products`, `orders`, `order_items`, `clinic_invites`.

Clinic users are tied to a single clinic via `profiles.clinic_id`. Reps own their clinics via `clinics.rep_id`. A trigger `handle_new_user()` runs on `auth.users` insert to create the `profiles` row and, for clinic invite signups, validate and consume the invite token.

Migrations live in `supabase/migrations/` and are the source of truth for schema — edit there, then push.

### Key utilities

- `cn()` in `src/lib/utils.ts` — Tailwind class merging (clsx + tailwind-merge)
- `formatCurrency(cents)` in `src/lib/utils.ts` — formats price_cents to USD string
- `requireAuth()` / `requireRole(role)` in `src/lib/auth.ts` — server-side guards that redirect
- `dashboardPathForRole(role)` in `src/lib/auth.ts` — returns the correct landing URL per role

### Environment

Requires `.env.local` with:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```
