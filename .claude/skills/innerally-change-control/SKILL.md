---
name: innerally-change-control
description: Load FIRST in every InnerAlly session before making any change. Defines the six non-negotiable discipline rules, what requires human (S.N.) approval, what requires an audit pass, how schema changes are gated, and the V1 quarantine policy. Load when asked to modify code, copy, schema, or product behavior; when unsure whether you are allowed to do something; or when a task seems to conflict with a rule.
---

# InnerAlly Change Control

InnerAlly is a body-first emotional-regulation PWA whose users may be dysregulated while using it. Changes here carry more than technical risk. Every rule below exists because of a real incident in this project's history. Violating one is never a judgment call an AI session gets to make alone.

## The Six Rules

| # | Rule | What it means in practice | Why it exists (incident) |
|---|------|--------------------------|--------------------------|
| 1 | **Copy requires S.N.'s approval before shipping** | You may draft pathway copy, labels, or any user-facing text, but present it for approval; never commit wording changes silently inside a "code" task. | Voice is load-bearing for safety (witness-not-cheerleader, invitations-not-imperatives — see `innerally-copy-and-voice`). A wrong tone can re-trigger a dysregulated user. |
| 2 | **New user choices require an audit pass** | Any change that adds a decision point for the user (a new button, branch, option) must be run through the tradeoff-audit method (see `innerally-safety-audit-playbook`) before implementation. | V1 collapsed partly from choice sprawl; V2 deliberately cut choice points from ~8 to 2. Cognitive load is a safety property for this audience. |
| 3 | **Safety invariants are never traded for velocity** | No commit may ship a pathway state that lacks (a) the always-visible exit or (b) the guaranteed down-regulation landing — not even as a "temporary scaffold, will fix later." | These two invariants are the app's core safety contract (see `innerally-architecture-contract`). A half-built pathway without an exit is worse than no pathway. |
| 4 | **Product-direction decisions belong to S.N., not AI sessions** | Sessions pressure-test and formalize decisions S.N. has made. If a task implies a new direction ("let's add streaks"), stop and surface it as a question instead of building. | Standing working agreement. The project's dual purpose (product + PM portfolio) means direction *is* the portfolio artifact. |
| 5 | **V1 remnants are quarantined** | The V1 survivor files (list in `innerally-architecture-contract`) are read-only history. Never import, call, extend, or route new features through them. You may propose retirement — through this change control. | The Feb 2026 rewrite (commit `2790d99`) deleted V1 code but left survivors and all V1 tables. Building on them fuses two product eras permanently. |
| 6 | **All schema changes are committed migration files** | Any database change (new table, column, drop, policy) is written as a SQL file in `supabase/migrations/` and committed. Never dashboard-only. Adopted 2026-07. | All 16 existing migrations are V1-era (2025-08/09). Every schema change since happened via dashboard, producing the drift that let the PRD claim `nvc_records` existed when it never did. |

## What Requires What

| You want to… | Gate |
|---|---|
| Fix a bug with no copy/schema/choice change | Proceed; note it in the session summary. |
| Change any user-visible wording | Draft → S.N. approval → then commit (Rule 1). |
| Add/remove/alter a user choice or branch | Audit pass first (Rule 2), then S.N. approval. |
| Touch schema | Write migration file, present for approval, commit (Rule 6). |
| Touch anything in the V1 quarantine list | Only to propose deletion; proposal goes to S.N. (Rule 5). |
| Change pathway structure, routing logic, or thresholds | Treat as product direction: surface to S.N. first (Rule 4). Note the ≥8 self-assessment threshold is an explicit hypothesis, not settled — changing it also requires the validation discipline in `innerally-validation-and-qa`. |
| Ship a partial pathway | Only if exit + down-regulation landing are present in the partial state (Rule 3). |

## Session Protocol

1. At session start, read this skill and `innerally-architecture-contract`.
2. Classify the task using the table above **before** writing code.
3. If the task requires approval, produce the artifact (draft copy, migration file, audit) and stop for sign-off rather than committing.
4. At session end, list any rule that was near-triggered, so S.N. sees the judgment calls.

## When NOT to use this skill
Never skip it. But for *reading/analysis-only* sessions (no changes), a skim of the table is sufficient. For details on the audit method, use `innerally-safety-audit-playbook`; for what the invariants technically are, use `innerally-architecture-contract`.

## Provenance and maintenance
- Rules 1–5 confirmed by S.N. 2026-07; Rule 6 adopted 2026-07 following the schema-drift finding.
- Incident evidence: commit history export 2026-07 (`2790d99` rewrite; 16 migrations all dated 2025-08-19 → 2025-09-04).
- Re-verify migration staleness: `ls supabase/migrations/ | sort | tail -3` — if newest is still `20250904…`, Rule 6 has not yet been exercised.
