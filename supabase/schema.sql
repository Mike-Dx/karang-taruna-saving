-- ============================================================
-- Group Savings -  Supabase schema
-- Run this whole file in the Supabase SQL Editor (once).
-- ============================================================

-- ---------- Tables ----------

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  username text not null unique,
  role text not null default 'member' check (role in ('superadmin', 'admin', 'member')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.savings (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles(id),
  amount numeric(15,2) not null check (amount > 0),
  saved_at date not null default current_date,
  via text not null check (via in ('cash', 'transfer', 'ewallet')),
  note text,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create index idx_savings_member on public.savings(member_id);
create index idx_savings_date on public.savings(saved_at);

-- ---------- Auto-create a profile on signup ----------

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Role helper (security definer avoids RLS recursion) ----------

create or replace function public.my_role()
returns text as $$
  select role from public.profiles where id = auth.uid();
$$ language sql security definer stable;

-- ---------- Row Level Security ----------

alter table public.profiles enable row level security;
alter table public.savings enable row level security;

-- Profiles: any signed-in user can read (needed for member dropdowns / names),
-- only superadmin can write. Auth-user creation itself goes through the
-- service role key on the server, which bypasses RLS.
create policy "read profiles" on public.profiles
  for select using (auth.role() = 'authenticated');

create policy "superadmin manages profiles" on public.profiles
  for all using (public.my_role() = 'superadmin');

-- Savings: members see their own rows; admin & superadmin see and manage all.
create policy "members read own savings" on public.savings
  for select using (
    member_id = auth.uid() or public.my_role() in ('admin', 'superadmin')
  );

create policy "admins insert savings" on public.savings
  for insert with check (public.my_role() in ('admin', 'superadmin'));

create policy "admins update savings" on public.savings
  for update using (public.my_role() in ('admin', 'superadmin'));

create policy "admins delete savings" on public.savings
  for delete using (public.my_role() in ('admin', 'superadmin'));

-- ---------- Per-member totals view ----------
-- security_invoker so the caller's RLS on `savings` applies:
-- members only see their own total, admins see everyone.

create or replace view public.member_totals
with (security_invoker = true) as
select
  p.id as member_id,
  p.full_name,
  p.is_active,
  count(s.id) as entry_count,
  coalesce(sum(s.amount), 0) as total_amount,
  max(s.saved_at) as last_saved_at
from public.profiles p
left join public.savings s on s.member_id = p.id
group by p.id, p.full_name, p.is_active;

-- ============================================================
-- AFTER running this file:
-- 1. Authentication → Users → "Add user" → create your own account
--    (email + password, check "Auto confirm").
-- 2. Set your username and promote yourself to superadmin:
--      update public.profiles
--      set role = 'superadmin', username = 'your_username'
--      where full_name = 'your@email.com';
-- 3. Every other user can then be created from the app's Users page,
--    where you'll set their username, email, and password.
-- ============================================================
