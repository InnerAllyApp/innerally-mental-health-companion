-- Sessions table: one row per wellness pathway session.
-- The existing SessionContext.tsx references this table but no migration existed.
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  body_location text,
  energy_level text,
  pathway_type text,
  anchor_method text,
  engage_activity text,
  engage_choices jsonb not null default '[]'::jsonb,
  outcome_rating int check (outcome_rating between 1 and 10),
  outcome_word text,
  abandoned boolean not null default false,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  duration_seconds int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.sessions enable row level security;

create policy "users_select_own_sessions" on public.sessions
  for select using (auth.uid() = user_id);

create policy "users_insert_own_sessions" on public.sessions
  for insert with check (auth.uid() = user_id);

create policy "users_update_own_sessions" on public.sessions
  for update using (auth.uid() = user_id);

create policy "users_delete_own_sessions" on public.sessions
  for delete using (auth.uid() = user_id);

create index idx_sessions_user_started on public.sessions (user_id, started_at desc);
create index idx_sessions_pathway on public.sessions (pathway_type, started_at desc);
create index idx_sessions_completed on public.sessions (completed_at) where completed_at is not null;

-- Reuse the existing trigger function (already defined in user_sessions migration)
create trigger sessions_update_updated_at
  before update on public.sessions
  for each row execute function public.update_updated_at_column();
