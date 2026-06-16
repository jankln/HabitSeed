-- HabitSeed initial schema
-- Tables: profiles, habits, habit_logs, push_tokens
-- Row-Level-Security restricts every row to its owner (auth.uid()).

-- ── profiles ────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url   text,
  created_at   timestamptz not null default now()
);

-- ── habits ──────────────────────────────────────────────────────────────────
do $$ begin
  create type public.habit_frequency as enum ('daily', 'weekdays', 'weekly');
exception when duplicate_object then null; end $$;

create table if not exists public.habits (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 60),
  emoji           text not null default '🌱',
  color           text not null default '#2f9e44' check (color ~ '^#[0-9a-fA-F]{6}$'),
  frequency       public.habit_frequency not null default 'daily',
  weekdays        smallint[] not null default '{}',
  target_per_week smallint not null default 1 check (target_per_week between 1 and 7),
  reminder_time   time,
  reminder_enabled boolean not null default false,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  archived_at     timestamptz
);

create index if not exists habits_user_active_idx
  on public.habits (user_id) where archived_at is null;

-- ── habit_logs (one check-off per habit per day) ─────────────────────────────
create table if not exists public.habit_logs (
  id         uuid primary key default gen_random_uuid(),
  habit_id   uuid not null references public.habits (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  date       date not null,
  value      integer not null default 1 check (value > 0),
  created_at timestamptz not null default now(),
  unique (habit_id, date)
);

create index if not exists habit_logs_user_date_idx
  on public.habit_logs (user_id, date);

-- ── push_tokens (for server-side evening reminders) ──────────────────────────
create table if not exists public.push_tokens (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  platform   text not null check (platform in ('android', 'web')),
  token      text not null,
  created_at timestamptz not null default now(),
  unique (user_id, token)
);

-- ── Row-Level-Security ───────────────────────────────────────────────────────
alter table public.profiles    enable row level security;
alter table public.habits      enable row level security;
alter table public.habit_logs  enable row level security;
alter table public.push_tokens enable row level security;

-- profiles: a user can read/update only their own profile row.
create policy "profiles read own"   on public.profiles for select using (auth.uid() = id);
create policy "profiles update own" on public.profiles for update using (auth.uid() = id);

-- habits / habit_logs / push_tokens: full CRUD scoped to the owner.
create policy "habits owner" on public.habits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "habit_logs owner" on public.habit_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "push_tokens owner" on public.push_tokens
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ── Auto-create a profile row on sign-up ─────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Realtime: stream habit + log changes to subscribed clients ───────────────
do $$ begin
  alter publication supabase_realtime add table public.habits;
exception when duplicate_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.habit_logs;
exception when duplicate_object then null; end $$;
