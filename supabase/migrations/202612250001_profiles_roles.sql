-- Migration 1: profiles and trusted role foundation.
-- This creates one profile per auth user and restricts role assignment to trusted server/service access.

create type public.app_role as enum ('user', 'admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null default 'user',
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'user')
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create policy "profiles_select_own_or_admin"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own_non_role_fields"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

revoke update(role) on public.profiles from authenticated;
revoke insert on public.profiles from authenticated;
grant update(display_name, avatar_url) on public.profiles to authenticated;

create or replace function public.prevent_profile_role_change()
returns trigger
language plpgsql
set search_path = public, auth
as $$
begin
  if new.role is distinct from old.role
     and current_user not in ('postgres', 'service_role')
  then
    raise exception 'Profile roles can only be changed by a trusted administrative process';
  end;
  return new;
end;
$$;

create trigger prevent_profile_role_change
  before update on public.profiles
  for each row execute procedure public.prevent_profile_role_change();

create or replace function public.assign_admin_role(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if current_user not in ('postgres', 'service_role') then
    raise exception 'Admin role assignment requires a trusted server process';
  end;

  update public.profiles
  set role = 'admin', updated_at = now()
  where id = target_user_id;

  if not found then
    raise exception 'Profile not found';
  end;
end;
$$;

revoke execute on function public.assign_admin_role(uuid) from public, anon, authenticated;
grant execute on function public.assign_admin_role(uuid) to postgres, service_role;
