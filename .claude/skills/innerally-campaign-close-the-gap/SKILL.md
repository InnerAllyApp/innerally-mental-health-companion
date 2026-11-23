---
name: innerally-campaign-close-the-gap
description: EXECUTABLE decision-gated campaign for InnerAlly's hardest live problem — restoring ground truth between PRD, repo, and database: verify true repo state, reconcile the PRD (including removing the false NvcPrompt claim and recording the NVC descope), backfill V2 schema as committed migrations, and retire the V1 ghost tables/code. Load when asked to "clean up the project", "fix the docs/schema drift", "finish Phase 1", or advance the project's main line of work.
---

# Campaign: Close the PRD-vs-Repo Gap

**Objective (measurable):** (1) The PRD contains no claim the repo can't evidence; (2) the repo's migration folder fully reconstructs the live V2 schema; (3) ghost tables/code are retired or formally quarantined per S.N.'s chosen option; (4) redefined Phase 1 acceptance passes with evidence. Success is a query/diff result, never judged by eye.

**Scope decision of record (S.N., 2026-07):** the NVC reflection feature is **DEFERRED** — removed from Phase 1 scope. Do NOT build `NvcPrompt.tsx`, do NOT create `nvc_records`. The Success path stands as identity message + self-assessment without an NVC step. If NVC is revived, that is a new S.N. decision (Rule 4) and re-enters through storyboard + audit.

**Standing constraints:** every phase routes through `innerally-change-control`; safety invariants hold at every intermediate state.

**Known wrong paths (fenced off):**
- ❌ Building NvcPrompt or creating `nvc_records` "since we're in there" — explicitly descoped.
- ❌ Repairing/extending any quarantined V1 module (Rule 5).
- ❌ Any dashboard-only schema change (Rule 6).
- ❌ Declaring Phase 1 done without running the acceptance protocol and citing evidence.

## Phase 0 — Ground-truth verification (30 min)

```bash
bash .claude/skills/innerally-campaign-close-the-gap/scripts/verify-state.sh
```
**Gate G0 expectations:** NvcPrompt ABSENT (correct — and now intended), ghost references confined to quarantine files, migrations ending at `20250904…`. → proceed. **If instead** newer migrations or an NvcPrompt file appear → the repo moved since 2026-07; STOP, re-run discovery, update the skills first.

## Phase 1 — PRD reconciliation

1. Correct §1.1: remove "NvcPrompt built and updated to Phase 2 spec" (false — F-3); replace with a dated reconciliation note: *"NVC reflection deferred by scope decision 2026-07; never implemented."*
2. Rewrite Phase 1 acceptance criteria without NVC: SOOTHE end-to-end (selection → ANCHOR → ENGAGE → INTEGRATE, both assessment branches) with session + events rows verifiably written to Supabase.
3. Sweep the PRD for any other repo-unevidenced "built" claims; every status keeps a commit hash or becomes "designed/planned" (docs-and-writing status language).

**Gate G1:** a reviewer (or next session) can verify every PRD implementation claim against the tree in <10 minutes. S.N. approves the reconciled PRD.

## Phase 2 — Backfill V2 schema as migrations

For each of `profiles`, `sessions`, `events`: extract live DDL (dashboard table definition, or `pg_dump --schema-only` if CLI access exists) into dated migration files marked "backfill — documents existing state", including RLS enablement + policies.

**Gate G2:** minimum bar — side-by-side diff of migration DDL vs live dashboard definitions reviewed clean. Gold bar — a scratch Supabase project + the migration folder reproduces all V2 tables and policies. Repo = schema source of truth achieved.

## Phase 3 — Ghost retirement (decision-gated menu, ranked)

Present S.N. the menu; do not choose unilaterally (Rule 4):
- **A (recommended): archive-then-drop.** Export ghost-table data (`intentions`, `posts`, `user_sessions` — S.N.'s own V1 test data) to JSON; migrations dropping all three; delete quarantined V1 files (`useIntentions`, `useUserSession`, `VisionBoard`, `AffirmationCard`, `aiService`, `useInnerAllyAI`) and both V1 edge functions in the same PR. Obligation: verify-state.sh shows zero references first.
- **B: drop tables, keep code quarantined.** Lower effort; dead code remains readable. Obligation: quarantine enforcement is forever.
- **C: defer.** Acceptable only if S.N. prioritizes pathway work; drift trap persists.

**Gate G3 (if A/B):** `pg_tables` shows exactly `profiles, sessions, events` (+ any newly migrated tables); verify-state.sh reports no ghost references; app still passes the manual protocol.

## Phase 4 — Acceptance run and promotion

1. Run the manual pathway test protocol (`innerally-validation-and-qa`) against redefined Phase 1 acceptance; capture SQL evidence.
2. Update sibling skills in the same session: `innerally-data-and-privacy` live-state table, `innerally-validation-and-qa` acceptance section, archaeology F-3/F-5 statuses, `innerally-architecture-contract` weak points.
3. Session summary to S.N. with evidence links.

**Final gate:** every updated doc claim cites a hash or query result; Phase 1 acceptance demonstrably passes.

## When NOT to use this skill
Unrelated bugfixes → `innerally-debugging-playbook`. New pathway authoring (RELEASE etc.) starts from storyboards after this campaign restores ground truth. Reviving NVC → new S.N. decision, new storyboard, new audit — not this campaign.

## Provenance and maintenance
- Problem selection + NVC descope confirmed by S.N. 2026-07; state facts verified 2026-07 (tree, history, live DB).
- This skill is consumed by success: when the final gate passes, mark it COMPLETED (keep it — portfolio evidence) and update siblings.
- Re-verify staleness before starting: Phase 0 script.
