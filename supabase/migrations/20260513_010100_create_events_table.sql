-- Analytics events table: append-only, one row per tracked user interaction.
-- bigserial PK (not uuid) — optimal for append-heavy insert workload.
-- Clients WRITE but never READ this table directly; reads go through materialized views.
create table if not exists public.events (
  id bigserial primary key,
  event_name text not null,
  event_properties jsonb not null default '{}'::jsonb,
  -- user_id is set server-side by trigger from auth.uid() — clients cannot spoof another user
  user_id uuid references auth.users(id) on delete cascade,
  -- user_id_hash is the pseudonymous handle used for analytics queries (SHA-256 per-install-salt)
  user_id_hash text,
  session_id uuid references public.sessions(id) on delete set null,
  client_id text,
  app_version text,
  occurred_at timestamptz not null default now(),
  -- separate from occurred_at to detect clock skew or batch lag
  inserted_at timestamptz not null default now()
);

alter table public.events enable row level security;

-- Clients can insert their own events. Server trigger stamps user_id from auth.uid().
create policy "users_insert_events" on public.events
  for insert with check (auth.uid() = user_id or user_id is null);

-- No SELECT policy — clients never read raw events. Reads are via service-role views only.

-- Trigger: authoritative server-side user_id stamp
create or replace function public.stamp_event_user_id()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  return new;
end; $$;

create trigger trg_stamp_event_user_id
  before insert on public.events
  for each row execute function public.stamp_event_user_id();

create index idx_events_occurred on public.events (occurred_at desc);
create index idx_events_name_occurred on public.events (event_name, occurred_at desc);
create index idx_events_user_hash_occurred on public.events (user_id_hash, occurred_at desc);
create index idx_events_session on public.events (session_id);
create index idx_events_properties_gin on public.events using gin (event_properties);
