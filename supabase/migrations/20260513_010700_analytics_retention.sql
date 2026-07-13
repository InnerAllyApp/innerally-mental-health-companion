-- 12-month data retention for analytics tables, per docs/prd-additions.md section A.4.
-- Errors are purged sooner (90d) since they're debugging data only.
-- Crisis events kept 24 months (aggregate-only; no identity attached).
-- Requires pg_cron extension: enable it in Supabase Dashboard → Database → Extensions.

create or replace function public.cleanup_analytics_retention()
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.events
    where occurred_at < now() - interval '12 months';

  delete from public.errors
    where occurred_at < now() - interval '90 days';

  delete from public.crisis_events
    where occurred_at < now() - interval '24 months';

  delete from public.experiment_assignments
    where assigned_at < now() - interval '12 months'
      and experiment_key in (
        select key from public.experiments where status = 'ended'
      );
end; $$;

-- Schedule nightly at 03:00 UTC (requires pg_cron extension)
-- Run this line manually after enabling the pg_cron extension:
-- select cron.schedule('analytics-retention', '0 3 * * *', 'select public.cleanup_analytics_retention();');
