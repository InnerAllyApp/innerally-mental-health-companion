---
name: innerally-failure-archaeology
description: The chronicle of InnerAlly's major investigations, dead ends, rejected approaches, and reverts — each as symptom → root cause → evidence → status. Load before re-investigating any odd repo state (ghost tables, duplicate session tables, missing components, stale docs), before proposing an approach that may already have been tried and rejected, or when git history seems to contradict the PRD.
---

# InnerAlly Failure Archaeology

Do not re-fight settled battles. Check here first.

## F-1 — The V1 death spiral and the Great Rewrite (the anchor entry)

- **Symptom:** Repo shows 67 of 72 commits packed into Aug 14 – Sep 4 2025, then 3 months of silence, then one giant commit deleting ~3,258 lines.
- **Root cause:** V1 was a mood-based app (MoodCheckIn, AngerProcessing, QuickPractices, SelfWorthExercise, GroundingPractice, AudioExperience) whose scope sprawled. Sep 2 alone shows ~20 fix commits and 2 reverts (`75ada98` Index page, `3b29f52` background). Firefighting replaced building; momentum died.
- **Evidence:** Commit `2790d99` (2026-02-18) deletes the six V1 components; `97aeb55` implements Phase 1 SOOTHE; design docs (audit, storyboards, V2 PRD) date from the gap.
- **Status:** SETTLED. V2 exists because of this. Lessons institutionalized as change-control Rules 2 (choice audits) and 5 (quarantine).

## F-2 — External audio dependencies break

- **Symptom (V1):** Repeated commits "Fix broken soundscape links", "Fix audio experience bugs" (2025-08-31 → 09-02, 6+ commits).
- **Root cause:** Soundscapes streamed from external sources (MyNoise et al.); links rotted or embedded poorly.
- **Resolution:** V2 decision — download and host audio locally, precache via PWA.
- **Status:** SETTLED. Do not propose external audio embeds.

## F-3 — The PRD's false claim: NvcPrompt "built"

- **Symptom:** V2 PRD §1.1 says NvcPrompt was "built and updated to Phase 2 spec." Earlier sessions assumed a localStorage-vs-Supabase persistence bug in it.
- **Root cause:** The component was authored in a chat session but **never committed**. Zero NVC mentions in all 72 commits; no `NvcPrompt.tsx` in the tree; no `nvc_records` migration; table absent from live DB (verified 2026-07).
- **Status:** RESOLVED BY DESCOPE (S.N., 2026-07): NVC reflection deferred — do not build NvcPrompt or create `nvc_records` while the descope stands. Remaining action: PRD reconciliation (campaign Phase 1). Lesson institutionalized: *PRD ≠ repo; ground every session in verified repo state.*

## F-4 — Schema drift via dashboard-only changes

- **Symptom:** Live DB has 6 tables; repo migrations (16 files, all 2025-08-19 → 09-04) describe only the V1 schema. `types.ts` was re-synced repeatedly (e.g. `a07d552`, 2025-12-14) as the only trace of DB changes.
- **Root cause:** Post-September schema work happened in the Supabase dashboard / via Lovable, never as committed migrations.
- **Status:** SETTLED policy-wise (change-control Rule 6, adopted 2026-07); backfill of V2 schema as migrations is a campaign step.

## F-5 — Ghost tables: intentions, posts, user_sessions

- **Symptom:** Three live tables no V2 doc mentions. `posts` has a "Users can view all posts" SELECT policy — a social-feed visibility model alien to V2.
- **Root cause:** V1 features (intentions/vision board, a posts experiment, an earlier sessions design). The rewrite deleted code, not tables; `user_sessions` is the superseded twin of `sessions`.
- **Status:** OPEN — quarantined; retirement (DROP via migrations) is a campaign step. Until then: never write to or build on them.

## F-6 — Wrong Rive runtime nearly adopted

- **Symptom:** Early animation planning reached for the React Native Rive runtime.
- **Root cause:** Rive ships per-platform runtimes; InnerAlly is web. Correct package: `@rive-app/react-canvas`.
- **Status:** SETTLED. Reference doc `rive-web-pwa.md` exists in project knowledge.

## F-7 — Native-mobile direction collided with tooling (the Lovable pivot)

- **Symptom:** Testing on iOS Safari degraded immersive elements (fire gazing, soundscapes); native path conflicted with the Lovable web stack.
- **Resolution:** PWA standalone mode (removes browser chrome) + offline support, treated as *requirements* for a dysregulated-user audience, not polish. Documented in the PWA Phase 1.5 PRD addendum.
- **Status:** SETTLED.

## F-8 — Real-time 3D ambitions

- **Symptom:** Desire for organic 3D fire in the SOOTHE anchor.
- **Root cause of rejection:** Live 3D in a mobile PWA cannot hold 60fps reliably.
- **Resolution:** Bake Blender renders to sprite-sheets, drive via Rive.
- **Status:** SETTLED as approach; pipeline itself unbuilt (Blender MCP install was in progress, unresolved).

## F-9 — localStorage-primary persistence

- **Symptom:** Early V2 design treated localStorage as the primary store.
- **Resolution:** Supabase-primary with localStorage as offline queue (`pending_nvc_record` pattern), because cross-device continuity and research questions require server data.
- **Status:** SETTLED in design; only partially realized in code (see F-3).

## Reading the git log without being misled

- "Approve (Lovable) tool use" commits (Sep 2025) are Lovable workflow artifacts, not meaningful changes.
- "Changes" (`2790d99`, `280a330`) are Lovable's default messages for large diffs — `2790d99` is actually the V2 rewrite.
- Commit bursts = Lovable sessions; gaps = design phases or stalls. Don't infer abandonment from silence alone — but note the repo has been idle since 2026-04-19.

## When NOT to use this skill
For *current* rules derived from these lessons, use `innerally-change-control`. For triaging a live bug, use `innerally-debugging-playbook` (it cross-references entries here).

## Provenance and maintenance
- Sources: full `git log --stat` export + GitHub tree API + live `pg_tables`/`pg_policies` queries, all 2026-07.
- Add a new entry whenever an investigation ends or an approach is rejected; an undocumented dead end is a battle someone will re-fight.
- Re-verify: F-3 `ls src/components/integrate/ | grep -i nvc` (empty = descope holding; a hit means someone built it — check for an S.N. revival decision); F-5 rerun the `pg_tables` query (ghosts present = still open).
