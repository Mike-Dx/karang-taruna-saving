-- ============================================================
-- Migration: add username-based login
-- Run this in Supabase SQL Editor if you already ran schema.sql
-- before this file existed.
-- ============================================================

alter table public.profiles add column if not exists username text;

-- Backfill existing users with a placeholder derived from full_name/email,
-- so the NOT NULL + UNIQUE constraints below can be applied safely.
-- You can (and should) change these to real usernames afterwards
-- from the app's Users page.
update public.profiles
set username = lower(regexp_replace(split_part(full_name, '@', 1), '[^a-zA-Z0-9_]', '', 'g'))
where username is null;

-- Guard against accidental duplicates created by the backfill above.
update public.profiles p
set username = username || '_' || substr(p.id::text, 1, 4)
where username in (
  select username from public.profiles
  group by username having count(*) > 1
);

alter table public.profiles alter column username set not null;
alter table public.profiles add constraint profiles_username_key unique (username);

-- Update the signup trigger so future users created with a username in
-- their metadata get it stored immediately (the app also sets it
-- explicitly right after creation, so this is a convenience backstop).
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
