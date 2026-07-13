import type { BodyLocation, EnergyLevel, PathwayType } from '@/lib/pathwayAlgorithm';

export type EventMap = {
  // ── Auth ───────────────────────────────────────────────────────────────────
  signup_started: { method: 'email' | 'google' | 'twitter' | 'github' };
  signup_completed: { method: 'email' | 'google' | 'twitter' | 'github' };
  signin_completed: { method: 'email' | 'google' | 'twitter' | 'github' };
  signout: Record<string, never>;

  // ── Selection funnel ───────────────────────────────────────────────────────
  saw_body_selector: Record<string, never>;
  body_location_selected: { body_location: BodyLocation; method: 'tap' | 'voice' };
  saw_energy_selector: Record<string, never>;
  energy_level_selected: { energy_level: EnergyLevel; method: 'tap' | 'voice' };

  // ── Pathway ────────────────────────────────────────────────────────────────
  pathway_suggested: {
    pathway_type: PathwayType;
    body_location: BodyLocation | null;
    energy_level: EnergyLevel | null;
    alternative_offered: boolean;
  };
  pathway_started: { pathway_type: PathwayType };
  pathway_abandoned: {
    reason: 'try_different' | 'take_break' | 'navigation' | 'interruption';
    outcome_rating?: number;
  };

  // ── Anchor ─────────────────────────────────────────────────────────────────
  anchor_started: { pathway_type: PathwayType | null; anchor_method: string | null };
  anchor_completed: { pathway_type: PathwayType | null; anchor_method: string | null; duration_seconds?: number };

  // ── Engage ─────────────────────────────────────────────────────────────────
  engage_started: { pathway_type: PathwayType | null; engage_activity: string | null };
  engage_completed: { pathway_type: PathwayType | null; engage_activity: string | null; duration_seconds?: number };

  // ── Integrate ──────────────────────────────────────────────────────────────
  identity_message_viewed: { pathway_type: PathwayType };
  integrate_rating_submitted: { outcome_rating: number };
  integrate_word_selected: { outcome_word: string };
  success_path_shown: { outcome_rating: number };
  support_path_shown: { outcome_rating: number };
  nvc_started: { outcome_rating: number };
  // NB: counts only — raw feeling/need strings are sensitive health data
  nvc_saved: { outcome_rating: number; selected_feelings_count: number; selected_needs_count: number };
  session_completed: {
    outcome_rating: number;
    outcome_word: string;
    pathway_type: PathwayType | null;
    duration_seconds?: number;
  };

  // ── Reflect (Phase 1.5) ────────────────────────────────────────────────────
  reflect_offered: { from_pathway: PathwayType | null };
  reflect_started: { from_pathway: PathwayType | null };
  reflect_step_completed: { step: 1 | 2 | 3 | 4 | 5 | 6; step_duration_seconds: number };
  reflect_voice_memo_recorded: { duration_seconds: number };
  reflect_abandoned: { at_step: 1 | 2 | 3 | 4 | 5 | 6 };
  reflect_completed: { total_duration_seconds: number; saved: boolean };
  reflect_saved: { word_count: number };
  reflect_not_saved: Record<string, never>;

  // ── Errors / perf ──────────────────────────────────────────────────────────
  audio_load_error: { layer: string; attempt: number };
  visual_only_mode_activated: { pathway_type: PathwayType | null };
  lottie_load_error: { animation: string };
  voice_input_error: { error_type: string };
  voice_input_abandoned: { attempts: number };
  database_save_error: {
    operation: 'session_insert' | 'session_update' | 'event_insert' | 'reflection_insert';
  };
  session_interrupted: { at_step: 'anchor' | 'engage' | 'integrate' };
  session_resumed: { at_step: 'anchor' | 'engage' | 'integrate'; minutes_since_interrupt: number };
  page_load_time: { path: string; load_time_ms: number };
  animation_dropped_frames: { component: string; dropped_pct: number };

  // ── Experimentation ────────────────────────────────────────────────────────
  experiment_exposure: { experiment_key: string; variant: string };
  feature_flag_evaluated: { flag_key: string; enabled: boolean };
};

export type EventName = keyof EventMap;

export const ALL_EVENT_NAMES: EventName[] = [
  'signup_started', 'signup_completed', 'signin_completed', 'signout',
  'saw_body_selector', 'body_location_selected', 'saw_energy_selector', 'energy_level_selected',
  'pathway_suggested', 'pathway_started', 'pathway_abandoned',
  'anchor_started', 'anchor_completed',
  'engage_started', 'engage_completed',
  'identity_message_viewed', 'integrate_rating_submitted', 'integrate_word_selected',
  'success_path_shown', 'support_path_shown',
  'nvc_started', 'nvc_saved', 'session_completed',
  'reflect_offered', 'reflect_started', 'reflect_step_completed', 'reflect_voice_memo_recorded',
  'reflect_abandoned', 'reflect_completed', 'reflect_saved', 'reflect_not_saved',
  'audio_load_error', 'visual_only_mode_activated', 'lottie_load_error',
  'voice_input_error', 'voice_input_abandoned', 'database_save_error',
  'session_interrupted', 'session_resumed', 'page_load_time', 'animation_dropped_frames',
  'experiment_exposure', 'feature_flag_evaluated',
];
