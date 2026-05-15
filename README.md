# Pharmbrella

B2B sales enablement for pharmaceutical sales reps and the clinics they serve.

## Stack

- **Next.js 15** (App Router, TypeScript)
- **Tailwind CSS** + **shadcn/ui**
- **Supabase** (Postgres, Auth, RLS)
- **Recharts**, **React Hook Form**, **Zod**

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Supabase

1. Create a project at [supabase.com](https://supabase.com/dashboard).
2. Copy `.env.example` to `.env.local` and add your URL and anon key.
3. Apply migrations (SQL Editor or CLI):

   ```bash
   npx supabase link --project-ref YOUR_REF
   npx supabase db push
   ```

   Or paste `supabase/migrations/20250515000000_initial_schema.sql` into the SQL Editor.

4. Regenerate types (optional):

   ```bash
   npx supabase gen types typescript --linked > src/types/database.ts
   ```

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Roles

| Role | Signup | Routes |
|------|--------|--------|
| **Rep** | Self-register at `/signup` | `/dashboard`, `/clinics`, `/products`, `/analytics` |
| **Clinic user** | Invite link `/signup/invite/[token]` | `/clinic/dashboard`, `/clinic/catalog`, `/clinic/orders` |

## Project structure

See the project brief for the full layout under `src/app`, `src/components`, `src/lib`, and `supabase/migrations`.

## Phase 1 checklist

- [x] Next.js + TypeScript + Tailwind
- [x] shadcn/ui base components
- [x] SQL migration + RLS policies
- [x] Typed Supabase clients + auth helpers
- [x] Middleware (session + role guards)
- [x] Auth pages (login, rep signup, clinic invite signup)
- [x] Placeholder rep & clinic dashboards

Next up: clinic CRUD forms, product management, analytics charts, invite generation UI.
