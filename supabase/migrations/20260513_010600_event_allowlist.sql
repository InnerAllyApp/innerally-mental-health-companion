-- Server-side event name allowlist: defense-in-depth so unknown events cannot reach the DB
-- even if the TypeScript layer is bypassed.
-- Every new event in src/lib/analytics/events.ts ALL_EVENT_NAMES must be added here too.
create table if not exists public.allowed_event_names (
  name text primary key,
  added_at timestamptz not null default now()
);

alter table public.allowed_event_names enable row level security;

-- Auth, selection
insert into public.allowed_event_names (name) values
  ('signup_started'), ('signup_completed'), ('signin_completed'), ('signout'),
  ('saw_body_selector'), ('body_location_selected'),
  ('saw_energy_selector'), ('energy_level_selected'),
  ('pathway_suggested'), ('pathway_started'), ('pathway_abandoned'),
  ('anchor_started'), ('anchor_completed'),
  ('engage_started'), ('engage_completed'),
  ('identity_message_viewed'), ('integrate_rating_submitted'), ('integrate_word_selected'),
  ('success_path_shown'), ('support_path_shown'),
  ('nvc_started'), ('nvc_saved'), ('session_completed'),
  ('reflect_offered'), ('reflect_started'), ('reflect_step_completed'),
  ('reflect_voice_memo_recorded'), ('reflect_abandoned'), ('reflect_completed'),
  ('reflect_saved'), ('reflect_not_saved'),
  ('audio_load_error'), ('visual_only_mode_activated'), ('lottie_load_error'),
  ('voice_input_error'), ('voice_input_abandoned'), ('database_save_error'),
  ('session_interrupted'), ('session_resumed'), ('page_load_time'),
  ('animation_dropped_frames'), ('experiment_exposure'), ('feature_flag_evaluated')
on conflict (name) do nothing;

-- Validation trigger: rejects any event_name not in the allowlist
create or replace function public.validate_event_name()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.allowed_event_names where name = new.event_name) then
    raise exception 'event_name "%" is not in the analytics allowlist. Add it to allowed_event_names and ALL_EVENT_NAMES in events.ts.', new.event_name;
  end if;
  return new;
end; $$;

create trigger trg_validate_event_name
  before insert on public.events
  for each row execute function public.validate_event_name();
