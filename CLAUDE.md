# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # local dev server at http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run lint     # next lint — NOTE: no ESLint config exists yet, so this
                 # drops into an interactive setup prompt rather than linting
```

There is no test suite. Type check with `npx tsc --noEmit` (fast) or a full `next build`; tsconfig is `noEmit`, `strict`.

Production: `docker compose -f docker-compose.prod.yml up -d --build` builds the standalone `Dockerfile` and joins self-hosted Supabase's `supabase_default` network (`SUPABASE_URL=http://kong:8000`); keys come from `.env`. Full steps in README §3.

`docker compose up --build` runs the same `next dev` in a container (`Dockerfile.dev`) against the same cloud Supabase. Compose deliberately avoids `env_file` — Next.js loads the bind-mounted `.env.local` itself, since Docker's parser can append `\r` to values and break auth.

## Environment

Copy `.env.example` → `.env.local` and fill three values from Supabase → Project Settings → API:
- `SUPABASE_URL`, `SUPABASE_ANON_KEY` — server-only too (runtime env, not baked into the build). The browser never talks to Supabase; everything goes through server components/actions.
- `SUPABASE_SERVICE_ROLE_KEY` — server-only, no `NEXT_PUBLIC_` prefix on purpose. It bypasses RLS and must never reach the browser.

Database setup: run `supabase/schema.sql` once in the Supabase SQL Editor, then create the first user in the Supabase dashboard and manually promote them to `superadmin` (see the comment block at the end of `schema.sql`). All other users are created from the app's Users page. `supabase/migration_username_login.sql` is a one-off catch-up for databases created before username login existed; new setups only need `schema.sql`.

## Architecture

Next.js 15 App Router + Supabase (Postgres, Auth, RLS). Tailwind CSS v4. TypeScript path alias `@/*` → `src/*`.

**Two Supabase clients — pick deliberately (`src/lib/supabase/`). There is intentionally no browser client:**
- `server.ts` `createClient()` — request-scoped, reads the session cookie, respects RLS. Default for reads/writes inside server components and server actions.
- `admin.ts` `createAdminClient()` — service-role, **bypasses RLS**, `server-only`. Used solely for username→email login lookup and superadmin user CRUD.

**Auth flow is username-based even though Supabase requires email.** Login (`src/app/(auth)/login/actions.ts`) takes a username, uses the admin client to look up the profile → `getUserById` → email, then signs in on the *request-scoped server client* so the session cookie lands on the response. `src/middleware.ts` refreshes the session and redirects unauthenticated users to `/login` (and authenticated users away from it). `requireProfile()` in `src/lib/auth.ts` is the gate every protected page/action calls — it redirects to `/login` if there's no user or the profile is inactive.

**Authorization is enforced in two independent layers:**
1. Server actions call `requireProfile()` then check role helpers `canManageSavings` / `canManageUsers` from `src/lib/types.ts`.
2. Postgres RLS policies in `schema.sql` re-enforce the same rules, so a direct Supabase API call with the anon key still can't write. RLS uses a `my_role()` `security definer` function to avoid policy recursion.

Because RLS filters rows, the same query returns different data per role — a `member` reading `savings` or the `member_totals` view (which is `security_invoker`) only sees their own rows; admins see everyone. Don't add app-level role filtering on top; let RLS do it.

**Roles:** `member` (read-only, own data), `admin` (full savings CRUD for everyone), `superadmin` (admin + user CRUD).

**Data model:** `profiles` (1:1 with `auth.users`, auto-created by the `handle_new_user` trigger on signup) and `savings` (deposits). `member_totals` is a per-member aggregate view. Amounts are `numeric(15,2)`, displayed as IDR via `src/lib/format.ts` (`Intl.NumberFormat("id-ID")`) — change that file to switch currency.

**Routes** (App Router groups): `(auth)/login`, and under `(app)`: `dashboard` (group total widget + per-member totals), `savings` (list/new/`[id]/edit`/import), `users` (superadmin CRUD), `account` (change own password). Each feature dir keeps its `actions.ts` (server actions) next to its `page.tsx`.

**i18n is homegrown and cookie-driven (`src/lib/i18n/`).** `dictionaries.ts` holds flat dotted keys per locale (`en`, `id`) plus `translate()`; the same lookup runs on both sides. Server components call `await getT()` (`server.ts`, reads the `locale` cookie); client components call `useI18n()` from `context.tsx`, whose provider is mounted in the root layout with the server-read locale so there's no hydration mismatch. `setLocale()` in `actions.ts` writes the cookie. Adding a locale means adding an entry to `LOCALES`/`LOCALE_LABELS` and a dictionary with the same key set as `en`. Note `VIA_LABELS` / `ROLE_LABELS` in `types.ts` are still English constants used for exports — UI code should prefer `t("via.*")` / `t("role.*")`.

**Export/report generation is client-side** (`src/lib/export.ts`, `"use client"`): xlsx via exceljs, PDF via jspdf + jspdf-autotable, PNG via html-to-image. It exports whatever rows the TanStack table currently has filtered, so filtering logic lives in `savings-table.tsx` and exports just consume its output.

**Styling** is Tailwind v4 with the palette and fonts declared in an `@theme` block in `src/app/globals.css` (`pine`, `ink`, `ink-soft`, `paper`, `line`, `brass`, …) — no `tailwind.config`. Use those token names rather than raw hex, and the `.money` class for amounts (tabular figures). Shared primitives live in `src/components/ui.tsx`.

## Conventions

- Server actions follow a `(_prev: State, formData: FormData) => Promise<State>` signature for `useActionState`, validate input with Zod, and call `revalidatePath` on both `/savings` and `/dashboard` after mutations.
- Deleting a user with existing deposits is blocked in `users/actions.ts` — deactivate (`is_active = false`) instead, to preserve ledger history. A superadmin cannot demote or delete their own account.
- Google Sheets import (`savings/import-actions.ts`) fetches the sheet's CSV export server-side (avoids CORS), maps multilingual header/method aliases (English + Indonesian), and matches members by username-then-full_name. Bad rows are skipped and reported, not fatal.
