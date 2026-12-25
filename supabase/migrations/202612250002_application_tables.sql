-- Migration 2: private application tables.
-- Records are owned by auth.uid(), and incidents provide the parent ownership chain.

create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text,
  description text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.incident_timeline (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.incidents(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  occurred_at timestamptz,
  title text not null,
  details text,
  created_at timestamptz not null default now()
);

create table public.incident_reports (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references public.incidents(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.incidents enable row level security;
alter table public.incident_timeline enable row level security;
alter table public.incident_reports enable row level security;

create or replace function public.owns_incident(target_incident_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.incidents
    where id = target_incident_id
      and user_id = auth.uid()
  );
$$;

revoke execute on function public.owns_incident(uuid) from public, anon;
grant execute on function public.owns_incident(uuid) to authenticated;
