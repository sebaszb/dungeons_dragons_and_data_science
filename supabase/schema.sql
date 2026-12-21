-- AI dungeon master skeleton schema
-- Run this in the Supabase SQL editor.

create extension if not exists "pgcrypto";

create table if not exists public.adventures (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique,
  host_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'active',
  current_turn_user_id uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.party_members (
  adventure_id uuid not null references public.adventures (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null,
  portrait text,
  turn_order integer not null,
  joined_at timestamptz not null default now(),
  primary key (adventure_id, user_id),
  unique (adventure_id, turn_order)
);

create table if not exists public.action_log (
  id uuid primary key default gen_random_uuid(),
  adventure_id uuid not null references public.adventures (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null,
  action_id text not null,
  action_label text not null,
  flavor_text text,
  dice_roll integer not null,
  difficulty integer not null,
  success boolean not null,
  narration text not null,
  created_at timestamptz not null default now()
);

create index if not exists party_members_user_id_idx on public.party_members (user_id);
create index if not exists action_log_adventure_id_idx on public.action_log (adventure_id, created_at);

-- New Supabase projects do not expose public tables automatically.
-- service_role needs write access for the Next.js server routes.
-- authenticated needs read access for Realtime and member checks.
grant select, insert, update, delete on table public.adventures to service_role;
grant select, insert, update, delete on table public.party_members to service_role;
grant select, insert, update, delete on table public.action_log to service_role;

grant select on table public.adventures to authenticated;
grant select on table public.party_members to authenticated;
grant select on table public.action_log to authenticated;

create or replace function public.is_adventure_member(p_adventure_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.party_members
    where adventure_id = p_adventure_id
      and user_id = auth.uid()
  );
$$;

revoke all on function public.is_adventure_member(uuid) from public;
grant execute on function public.is_adventure_member(uuid) to authenticated;

alter table public.adventures enable row level security;
alter table public.party_members enable row level security;
alter table public.action_log enable row level security;

drop policy if exists "Members can read adventures" on public.adventures;
create policy "Members can read adventures"
  on public.adventures
  for select
  to authenticated
  using (public.is_adventure_member(id));

drop policy if exists "Members can read party" on public.party_members;
create policy "Members can read party"
  on public.party_members
  for select
  to authenticated
  using (public.is_adventure_member(adventure_id));

drop policy if exists "Members can read action log" on public.action_log;
create policy "Members can read action log"
  on public.action_log
  for select
  to authenticated
  using (public.is_adventure_member(adventure_id));

alter table public.adventures replica identity full;
alter table public.party_members replica identity full;
alter table public.action_log replica identity full;

do $$
begin
  begin
    alter publication supabase_realtime add table public.adventures;
  exception
    when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.party_members;
  exception
    when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.action_log;
  exception
    when duplicate_object then null;
  end;
end $$;
