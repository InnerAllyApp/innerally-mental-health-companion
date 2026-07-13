-- Feature flags for controlled rollouts (e.g. Phase 1.5 Reflect feature).
-- Clients can READ flags (they're config, not sensitive). Only service role can write.
create table if not exists public.feature_flags (
  key text primary key,
  enabled boolean not null default false,
  rollout_percentage int not null default 0
    check (rollout_percentage between 0 and 100),
  -- e.g. { "min_app_version": "1.2.0", "pathway_type": ["soothe"] }
  target_filter jsonb not null default '{}'::jsonb,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.feature_flags enable row level security;

-- Flags are public config; any authenticated user can read
create policy "authenticated_read_flags" on public.feature_flags
  for select using (auth.uid() is not null);

-- No client INSERT/UPDATE/DELETE — managed via service role (Supabase Studio or admin scripts)
