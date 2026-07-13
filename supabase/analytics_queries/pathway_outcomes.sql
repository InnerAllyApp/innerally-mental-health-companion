-- Pathway outcomes: which pathways are working best?
-- Joins sessions table with integrate_rating_submitted events.

select
  s.pathway_type,
  s.body_location,
  s.energy_level,
  count(*) as n_sessions,
  count(*) filter (where s.completed_at is not null and not s.abandoned) as n_completed,
  round(avg(s.outcome_rating) filter (where s.outcome_rating is not null), 2) as avg_outcome_rating,
  round(
    100.0 * count(*) filter (where s.outcome_rating >= 8)
    / nullif(count(*) filter (where s.outcome_rating is not null), 0),
    1
  ) as pct_rating_8plus,
  round(
    100.0 * count(*) filter (where s.abandoned)
    / nullif(count(*), 0),
    1
  ) as pct_abandoned,
  round(avg(s.duration_seconds) filter (where s.duration_seconds is not null)) as avg_duration_seconds
from public.sessions s
where s.started_at >= now() - interval '30 days'
group by s.pathway_type, s.body_location, s.energy_level
order by n_sessions desc;
