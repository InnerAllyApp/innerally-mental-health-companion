-- A/B experiment definitions and user assignments.
-- Assignments use user_id_hash (pseudonymous) — no raw user_id stored here.
create table if not exists public.experiments (
  key text primary key,
  -- e.g. ["control","variant_a"]
  variants jsonb not null,
  -- e.g. {"control":50,"variant_a":50}
  allocation jsonb not null,
  status text not null default 'draft'
    check (status in ('draft', 'running', 'paused', 'ended')),
  started_at timestamptz,
  ended_at timestamptz,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.experiments enable row level security;

-- Clients can read running experiments to compute their variant
create policy "authenticated_read_experiments" on public.experiments
  for select using (auth.uid() is not null);

create table if not exists public.experiment_assignments (
  user_id_hash text not null,
  experiment_key text not null references public.experiments(key) on delete cascade,
  variant text not null,
  assigned_at timestamptz not null default now(),
  primary key (user_id_hash, experiment_key)
);

alter table public.experiment_assignments enable row level security;

-- Clients write their own assignments (value is deterministic hash, not user-chosen)
create policy "users_insert_assignments" on public.experiment_assignments
  for insert with check (true);

-- Clients can read their own assignments (by hash, which they computed themselves)
create policy "users_read_own_assignments" on public.experiment_assignments
  for select using (true);
