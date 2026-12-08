# Migrations

> [!WARNING]
> **Do not run `supabase db push` until follow-ups 1–2 (reconciling the May migrations with the live database) are done. Applying them as they are can break session saving.**

## Why

The live `events` and `sessions` tables were created by hand in the Supabase SQL Editor in February 2026. The May 2026 migrations in this folder (`20260513_*`) were committed in December 2026 but **have not been applied**, and they don't match the live tables:

- **Follow-up 1: reconcile `events` and `sessions`.** The migrations use `CREATE TABLE IF NOT EXISTS`, so they skip both live tables and never add the columns the code expects.
  - `events` is missing `user_id_hash`, `client_id`, `app_version`, `occurred_at` and `inserted_at`. Its `id` is `uuid` live but `bigserial` in the migration, and the live table uses `created_at`, not `occurred_at`.
  - `sessions` is missing `started_at` and `updated_at`.
- **Follow-up 2: hold the `updated_at` trigger.** The trigger migration references `sessions.updated_at`, which doesn't exist live. If it's applied first, every update to `sessions` fails, and that is what breaks session saving.

## Rules

- Schema changes go in as migration files in this folder, never by hand in the SQL Editor (change-control Rule 6).
- Don't touch the legacy tables `intentions`, `posts` or `user_sessions` as part of this reconciliation.
- After reconciling, regenerate `src/integrations/supabase/types.ts`.
