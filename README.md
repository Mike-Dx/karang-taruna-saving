# Buku Kas -  Group Savings

A group savings app: admins record deposits members hand over (cash, bank
transfer, or e-wallet); everyone can see the ledger according to their role.

**Stack:** Next.js 15 (App Router) · Supabase (Postgres + Auth + RLS) ·
Tailwind CSS v4 · TanStack Table · exceljs / jspdf / html-to-image

## Features

- Record deposits: member, amount, date, via (cash / transfer / e-wallet), note
- Full list with search, member / method / date-range filters, column sorting
- Per-member totals with deposit count and last-deposit date
- Group total widget (exportable as a PNG)
- Export the filtered list to Excel, PDF, or image
- Email + username + password: members **sign in with a username**; email is
  stored internally (Supabase requires one) but never used at login. Three roles:
  - **member** -  sees only their own deposits and total
  - **admin** -  records/edits/deletes deposits for everyone
  - **superadmin** -  admin + full user CRUD (create, edit role/password, deactivate, delete)
- Role enforcement in two layers: server actions **and** Postgres Row Level Security

## 1. Supabase setup (~5 minutes)

1. Create a project at [supabase.com](https://supabase.com) (free tier is fine).
2. Open **SQL Editor**, paste the entire contents of `supabase/schema.sql`, run it.
3. Go to **Authentication → Users → Add user**: create your own account
   (email + password, tick *Auto Confirm User*).
4. Back in SQL Editor, set your username and promote yourself:

   ```sql
   update public.profiles
   set role = 'superadmin', username = 'your_username'
   where full_name = 'your@email.com';
   ```

5. Grab your keys from **Project Settings → API**.

## 2. Run locally

```bash
cp .env.example .env.local   # fill in the three values
npm install
npm run dev
```

Sign in at http://localhost:3000 with the account from step 3 -  then create
every other user from the **Users** page inside the app.

### Or run it in Docker (points at the same cloud Supabase)

Requires Docker Desktop. Uses `.env.local`, so create it first (same three
keys as above).

```bash
cp .env.example .env.local   # fill in your Supabase values
docker compose up --build
```

Open http://localhost:3000. This runs `next dev` inside the container with hot
reload -  edit files on your machine and the browser refreshes automatically.

Common commands:

```bash
docker compose up            # start (after first build)
docker compose up --build    # rebuild after changing package.json
docker compose down          # stop and remove the container
docker compose logs -f web   # follow logs
```

If you add a dependency (change `package.json`), rerun with `--build` so the
container reinstalls. The container keeps its own `node_modules`, so your host
folder and the container never fight over native binaries.

## 3. Deploy to Vercel

1. Push this folder to a Git repo, import it in Vercel.
2. Add the three environment variables from `.env.example`
   (Project → Settings → Environment Variables).
3. Deploy. No other config needed.

> `SUPABASE_SERVICE_ROLE_KEY` has no `NEXT_PUBLIC_` prefix on purpose -  it must
> never reach the browser. It is only used inside server actions for user CRUD.

## Project map

```
supabase/schema.sql              tables, trigger, RLS policies, totals view
supabase/migration_username_login.sql   run only if you deployed before username login existed
src/middleware.ts                session refresh + login redirect
src/lib/supabase/{client,server,admin}.ts
src/lib/{auth,types,format,export}.ts
src/app/(auth)/login/            sign-in page
src/app/(app)/dashboard/         total widget + per-member totals
src/app/(app)/savings/           list · new · [id]/edit + server actions
src/app/(app)/users/             superadmin user CRUD + server actions
src/components/                  table, forms, dashboard, UI primitives
```

## Notes & conventions

- Amounts are stored as `numeric(15,2)` and displayed as IDR
  (`Intl.NumberFormat("id-ID")`). Change `src/lib/format.ts` for another currency.
- Deleting a user who already has deposits is blocked -  deactivate instead, so
  the ledger history stays intact.
- Members are read-only by design: RLS only lets `admin`/`superadmin` write to
  `savings`, even if someone calls the Supabase API directly with the anon key.
