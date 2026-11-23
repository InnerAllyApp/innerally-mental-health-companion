---
name: innerally-debugging-playbook
description: Symptom→triage table for InnerAlly's known failure modes — data not persisting, tables "missing", audio problems, iOS Safari quirks, type errors, stale caches — plus discriminating experiments that identify the cause instead of guessing. Load when anything is broken, behaving inconsistently, or failing only on some devices.
---

# InnerAlly Debugging Playbook

Rule zero: **measure before eyeballing.** Every triage row ends in a discriminating experiment — run it before proposing a fix. Rule zero-point-five: before debugging any feature, confirm the feature *exists in code* (see F-3 in `innerally-failure-archaeology`; this project has debugged nonexistent components before).

## Symptom → triage

| Symptom | Most likely | Discriminate by |
|---|---|---|
| Data "not saving" for NVC reflection | The component and `nvc_records` table **don't exist** (PRD falsely says otherwise) | `ls src/components/integrate/ \| grep -i nvc` and check table list. If absent → not a bug; it's the open campaign. |
| Insert/select fails with empty result or permission error | RLS: no matching policy for the operation, or user not authenticated | Run the same query in SQL editor as `postgres` role (bypasses RLS): if it works there but not in-app → policy/auth issue. Check `auth.uid()` is non-null in session. |
| Insert works but SELECT returns nothing | Policy exists for INSERT but not SELECT (or vice versa) | `SELECT policyname, cmd FROM pg_policies WHERE tablename='<t>';` — check every cmd the feature needs |
| TypeScript errors: table/column "does not exist" though dashboard shows it | `types.ts` stale (known trap) | Compare `src/integrations/supabase/types.ts` against dashboard schema; regenerate types |
| Two session-ish tables confuse a query | Writing to `user_sessions` (V1 ghost) instead of `sessions` | `grep -rn "user_sessions" src/` — any hit in V2 code is a quarantine leak; fix the reference, never "fix" by extending the ghost |
| Audio doesn't play on iOS Safari but works on desktop | iOS autoplay policy: audio requires a user gesture; also codec/bitrate behavior differs | Test: does audio start after an explicit tap handler? If yes → gate playback on first interaction. Never add autoplay workarounds that remove user control. |
| Audio file 404s | External link rot (the V1 classic) — should be impossible now (local hosting policy, F-2) | `grep -rn "https\?://" src/components/engage/` — any external audio URL violates the settled decision |
| Immersive visuals janky on mobile | Attempting live rendering beyond mobile GPU budget | Profile FPS (Chrome DevTools → Performance). Remember the settled decision: baked sprite-sheets, not live 3D |
| Behavior differs Lovable-preview vs local | Dual lockfile split (bun vs npm) or divergent env vars | Compare dependency versions actually installed; see `innerally-build-and-run` TRAP |
| Change deployed but users see old version | Service-worker cache (only if PWA layer is actually built — verify first) | `grep -n "VitePWA\|workbox" vite.config.ts` — if PWA absent, look at hosting cache instead |
| Voice recording works on Android, fails/oversized on iOS | Codec support differs; Opus@32kbps (~1.2MB/5min) vs AAC@64kbps (~2.4MB/5min) | Log `MediaRecorder.isTypeSupported(...)` per candidate mime type on the failing device |
| Edge function 500s | Missing secret (`Deno.env.get` returns undefined) or CORS | Check function logs in Supabase; confirm secret set in function config, never hardcoded |

## Debugging discipline for this project

1. **Reproduce with a measurement** (log line, SQL result, FPS number, HTTP status) — not "it looks wrong."
2. **Check the archaeology** (`innerally-failure-archaeology`) — is this a settled battle?
3. **Locate the era.** If the broken code is on the quarantine list, the fix is *retirement or rerouting*, never repair-and-extend (Rule 5).
4. **Fix at the true layer.** Example: a misroute complaint is usually a pathway-safety design question (routing is knowingly lossy), not an algorithm bug — that's Rule 4 territory.
5. **A safety invariant is never the thing you relax to make a bug go away** (Rule 3).

## When NOT to use this skill
Design/therapeutic concerns → `innerally-safety-audit-playbook`. Environment won't even start → `innerally-build-and-run`. Schema questions → `innerally-data-and-privacy`.

## Provenance and maintenance
- Rows derive from verified incidents (commit history, DB queries 2026-07) and settled decisions; iOS/codec rows from the project's testing record (2025-12 → 2026-04).
- When a new failure mode costs >1 hour, add a row here AND an entry in `innerally-failure-archaeology` (story there, triage here).
- Re-verify quarantine-leak greps quarterly: `grep -rn "user_sessions\|useIntentions\|aiService" src/ | grep -v "hooks/useIntentions\|services/aiService"`.
