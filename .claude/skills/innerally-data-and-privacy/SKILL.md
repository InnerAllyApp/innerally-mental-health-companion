---
name: innerally-data-and-privacy
description: The VERIFIED database state of InnerAlly (live tables incl. V1 ghosts, RLS status, policies), the planned-but-absent schema (nvc_records), privacy commitments (crisis guard, retention, deletion), and how to make any schema change correctly via committed migrations. Load before touching Supabase, writing queries, adding persistence to a feature, or reasoning about what data exists.
---

# InnerAlly Data & Privacy

## Live database state — verified 2026-07, trust this over the PRD

Query used: `SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname='public';`

| Table | RLS | Era | Status |
|---|---|---|---|
| `profiles` | ✅ true | V2 | Active |
| `sessions` | ✅ true | V2 | Active |
| `events` | ✅ true | V2 | Active |
| `intentions` | ✅ true | V1 | **GHOST — quarantined, never write** |
| `posts` | ✅ true | V1 | **GHOST — note: SELECT policy is "view all posts" (shared visibility)** |
| `user_sessions` | ✅ true | V1 | **GHOST — superseded twin of `sessions`; never confuse the two** |
| `nvc_records` | — | V2 (deferred) | **DOES NOT EXIST — and must not be created**: NVC feature deferred by S.N. scope decision 2026-07 |

Policies (verified via `pg_policies`, 2026-07) are user-scoped ("Users can view/insert/update their own …") on all tables except the `posts` view-all SELECT. DELETE policies exist only on `intentions` and `posts` among those observed — the retention commitments below will require adding delete paths for V2 tables.

## Why RLS is the only wall

The Supabase **anon key** is public by design (it ships in client code and sat in git history when the repo was briefly public, 2026-07). Row-Level Security — Postgres policies evaluated per-request against `auth.uid()` — is therefore the *entire* authorization model. Consequences:
- Every new table MUST enable RLS and add user-scoped policies **in the same migration** — a table created without them is either world-readable (RLS off) or bricked (RLS on, no policies).
- The **service_role key bypasses RLS entirely**: it must never appear in client code, committed files, or chat. Edge functions read secrets via `Deno.env.get(...)` only (this is the pattern already used by `supabase/functions/ai-chat/index.ts`).

## Privacy commitments (design contracts from the PRD/decision record)

1. **Crisis persistence guard** — content flagged in a crisis context is exempt from normal persistence/analytics; never analyze, embed, or surface it.
2. **Retention** — individual embeddings deleted at 12 months; pattern-recognition centroids may be retained at account deletion (Phase 3 embedding work is explicit opt-in; Phase 2 uses compute-on-read, no embeddings stored).
3. **Sensitive-content minimalism** — NVC text and voice recordings are the most sensitive artifacts; store only what the feature requires, user-scoped, with a deletion path.
4. **Offline queue** — writes made offline queue in localStorage (e.g. `pending_nvc_record`) and flush to Supabase on reconnect; localStorage is a queue, not a store of record.

## How to change schema (the only allowed way — change-control Rule 6)

1. Write SQL in a new file: `supabase/migrations/<YYYYMMDDHHMMSS>_<slug>.sql` (match the existing 16 files' naming).
2. The migration must be self-contained: `CREATE TABLE …; ALTER TABLE … ENABLE ROW LEVEL SECURITY; CREATE POLICY …` — all in one file.
3. Present for S.N. approval, commit, then apply.
4. Regenerate types afterward so `src/integrations/supabase/types.ts` matches (this file was historically re-synced manually; drift between it and the live DB is a known trap).

Template for a new user-scoped table:
```sql
CREATE TABLE public.example (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.example ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own example" ON public.example FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own example" ON public.example FOR INSERT WITH CHECK (auth.uid() = user_id);
```

## When NOT to use this skill
For which features *should* persist what, use the PRD + `innerally-architecture-contract`. For the plan that reconciles the PRD and retires ghosts, use `innerally-campaign-close-the-gap`. For queue/offline behavior debugging, use `innerally-debugging-playbook`.

## Provenance and maintenance
- Verified 2026-07 via live SQL (`pg_tables`, `pg_policies`) and GitHub tree (16 migrations, all dated 2025-08-19 → 2025-09-04).
- Re-verify tables+RLS: rerun the pg_tables query. Re-verify policies: `SELECT tablename, policyname, cmd FROM pg_policies WHERE schemaname='public' ORDER BY tablename;`
- Re-verify migration freshness: `ls supabase/migrations/ | sort | tail -3`.
- This file is stale the moment a migration lands — update the table above in the same change.
