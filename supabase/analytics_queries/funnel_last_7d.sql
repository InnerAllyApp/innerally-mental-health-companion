-- 7-day funnel: how many distinct users reached each step of the session flow.
-- Run in Supabase Studio SQL editor. Refresh manually or promote to a materialized view later.

with date_range as (
  select now() - interval '7 days' as start_at
),
funnel_steps as (
  select
    event_name,
    count(distinct user_id_hash) as unique_users
  from public.events, date_range
  where occurred_at >= date_range.start_at
    and event_name in (
      'saw_body_selector',
      'body_location_selected',
      'saw_energy_selector',
      'energy_level_selected',
      'pathway_suggested',
      'pathway_started',
      'anchor_completed',
      'engage_completed',
      'integrate_rating_submitted',
      'session_completed'
    )
  group by event_name
)
select
  step_order,
  event_name,
  unique_users,
  round(
    100.0 * unique_users / nullif(
      first_value(unique_users) over (order by step_order), 0
    ), 1
  ) as pct_of_top
from (
  select
    case event_name
      when 'saw_body_selector'          then 1
      when 'body_location_selected'     then 2
      when 'saw_energy_selector'        then 3
      when 'energy_level_selected'      then 4
      when 'pathway_suggested'          then 5
      when 'pathway_started'            then 6
      when 'anchor_completed'           then 7
      when 'engage_completed'           then 8
      when 'integrate_rating_submitted' then 9
      when 'session_completed'          then 10
    end as step_order,
    event_name,
    unique_users
  from funnel_steps
) ordered
order by step_order;
