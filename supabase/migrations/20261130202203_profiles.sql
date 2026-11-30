-- profiles: one row per account, holding the public-facing identity.
--
-- Login details (phone number, sessions) stay in Supabase's own auth.users table.
-- Everything here is keyed by the same id, so future per-user tables
-- (artists, follows, settings, ...) reference profiles(id) and live in their own
-- tables instead of growing this one.

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  -- The @handle. Null until the user picks one during onboarding,
  -- so "username is null" means "hasn't finished signing up".
  username     text unique
               constraint username_format check (
                 username ~ '^[a-z0-9_][a-z0-9._]{1,18}[a-z0-9_]$'  -- 3-20 chars, lowercase
                 and username !~ '\.\.'                              -- no ".."
               ),
  display_name text constraint display_name_length check (char_length(display_name) between 1 and 50),
  -- Path inside the "avatars" storage bucket (e.g. "<user id>/avatar.jpg"), not a full URL,
  -- so the storage host or CDN can change without rewriting rows.
  avatar_path  text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.profiles is 'Public identity for each account. One row per auth.users row.';

-- Keep updated_at current on every change.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Create an empty profile the moment an account is created (first verified sign-in).
-- security definer: runs with the table owner's rights, since the new user
-- isn't allowed to insert rows themselves.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row-level security: the database, not the app, decides who can do what.
alter table public.profiles enable row level security;

-- Logged-out visitors get nothing. Signed-in users can read everyone's profile
-- (needed for friend search and handle lookups) but only change their own.
revoke all on public.profiles from anon;
revoke insert, update, delete on public.profiles from authenticated;
grant update (username, display_name, avatar_path) on public.profiles to authenticated;

create policy "signed-in users can read profiles"
  on public.profiles for select
  to authenticated
  using (true);

-- (select auth.uid()) is evaluated once per query instead of once per row,
-- which matters once the table is large.
create policy "users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Lets the handle screen show "available" / "taken" while typing.
create function public.is_username_available(name text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select not exists (select 1 from public.profiles where username = lower(name));
$$;

revoke execute on function public.is_username_available(text) from public, anon;
grant execute on function public.is_username_available(text) to authenticated;

-- Profile photos. Public bucket so images load fast from the CDN without
-- signed URLs; uploads are limited to each user's own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']);

-- Viewing the image goes through the public URL and needs no policy. This one lets the storage
-- API list a user's own files, which it requires before it will delete or replace them.
create policy "users can list their own avatar files"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "users can upload their own avatar"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "users can replace their own avatar"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "users can delete their own avatar"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
