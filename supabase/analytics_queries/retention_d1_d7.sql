-- User retention: what fraction of users return after their first session?
-- Computes D1, D3, D7 return rates by cohort week.

with first_sessions as (
  select
    user_id_hash,
    date_trunc('week', min(occurred_at)) as cohort_week,
    min(occurred_at) as first_session_at
  from public.events
  where event_name = 'session_completed'
    and user_id_hash is not null
  group by user_id_hash
),
return_flags as (
  select
    f.user_id_hash,
    f.cohort_week,
    max(case when e.occurred_at >= f.first_session_at + interval '1 day'
              and e.occurred_at <  f.first_session_at + interval '2 days'
             then 1 else 0 end) as returned_d1,
    max(case when e.occurred_at >= f.first_session_at + interval '3 days'
              and e.occurred_at <  f.first_session_at + interval '4 days'
             then 1 else 0 end) as returned_d3,
    max(case when e.occurred_at >= f.first_session_at + interval '7 days'
              and e.occurred_at <  f.first_session_at + interval '8 days'
             then 1 else 0 end) as returned_d7
  from first_sessions f
  left join public.events e
    on e.user_id_hash = f.user_id_hash
   and e.event_name = 'session_completed'
   and e.occurred_at > f.first_session_at
  group by f.user_id_hash, f.cohort_week
)
select
  cohort_week,
  count(*) as cohort_size,
  round(100.0 * sum(returned_d1) / count(*), 1) as d1_pct,
  round(100.0 * sum(returned_d3) / count(*), 1) as d3_pct,
  round(100.0 * sum(returned_d7) / count(*), 1) as d7_pct
from return_flags
group by cohort_week
order by cohort_week desc;
