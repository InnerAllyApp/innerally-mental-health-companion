-- Client error capture table. Stores hashed stacks (not raw stacks) to avoid
-- leaking source paths or user-entered content via error messages.
create table if not exists public.errors (
  id bigserial primary key,
  -- 'js_error' | 'unhandled_rejection' | 'react_error_boundary' | 'audio' | 'lottie' | 'voice' | 'db' | 'edge_fn'
  error_type text not null,
  -- truncated and PII-scrubbed before insert (client-side)
  message text,
  -- SHA-256 of normalized stack (NOT the full stack — no source paths stored)
  stack_hash text,
  -- pathname only, no query string
  url_path text,
  -- nullable; omitted for crisis paths
  user_id_hash text,
  app_version text,
  -- coarsened: 'safari-ios' | 'chrome-android' | 'firefox-desktop' | etc.
  user_agent_family text,
  occurred_at timestamptz not null default now()
);

alter table public.errors enable row level security;

-- Authenticated clients can insert errors; no SELECT (errors reviewed via service role only)
create policy "users_insert_errors" on public.errors
  for insert with check (auth.uid() is not null);

create index idx_errors_stack_occurred on public.errors (stack_hash, occurred_at desc);
create index idx_errors_type_occurred on public.errors (error_type, occurred_at desc);
