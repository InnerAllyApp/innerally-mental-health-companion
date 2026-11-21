-- Crisis events table: intentionally contains NO user identity.
-- Per docs/prd-additions.md section A.7: crisis access must not be linkable to a person.
-- Schema enforces this by having no user_id, user_id_hash, or session_id columns.
-- Service-role SELECT only — no client reads.
create table if not exists public.crisis_events (
  id bigserial primary key,
  -- '988' | 'crisis_text_line'
  resource text not null check (resource in ('988', 'crisis_text_line')),
  app_version text,
  occurred_at timestamptz not null default now()
);

alter table public.crisis_events enable row level security;

-- Any authenticated user can insert (resource is not identity-linked)
create policy "users_insert_crisis_events" on public.crisis_events
  for insert with check (true);

-- No SELECT policy — only service role can read (for aggregate counts)
create index idx_crisis_events_occurred on public.crisis_events (occurred_at desc);
