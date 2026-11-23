---
name: innerally-validation-and-qa
description: What counts as evidence in InnerAlly — acceptance criteria discipline, the current Phase 1 acceptance state (failing, and why), the hypothesis backlog, manual test protocol for pathways, and the scoped first user-research test. Load before declaring anything "done", "working", or "validated", before demos, and when planning tests.
---

# InnerAlly Validation & QA

## The evidence bar

A thing is **done** when its acceptance criteria pass with observable evidence (a query result, a recorded session walkthrough, a measured number) — never "it looks right." A thing is **validated** only when real-user evidence supports it. Keep the two words distinct in all writing: *built → done → validated* is the ladder, and most of InnerAlly's design sits at *built* with explicit hypotheses awaiting *validated*.

Core lesson institutionalized here: **emotional safety is an ongoing practice confirmed by real user testing, not a pre-build certification.** Never write "safety ensured"; write what was checked and what remains assumed.

## Phase 1 acceptance — current truth (updated 2026-07)

Scope decision of record (S.N., 2026-07): **the NVC reflection is DEFERRED and removed from Phase 1 acceptance** (it was never built — archaeology F-3). Redefined acceptance: SOOTHE end-to-end — selection → ANCHOR → ENGAGE → INTEGRATE with both assessment branches — with session and events rows verifiably written to Supabase (SQL evidence, not UI impression). Status: **UNVERIFIED** — run the manual protocol below and capture evidence before claiming it passes. The honest current claim until then: "SOOTHE flow implemented; acceptance run pending."

## Manual pathway test protocol (run per change to any pathway surface)

1. **Happy path:** body→energy→suggestion→ANCHOR→ENGAGE→INTEGRATE, self-assessment both branches (≥8 and <8), through to landing. Evidence: session row + events written (verify by SQL, not UI).
2. **Exit at every beat:** trigger the exit on each screen; confirm it is visible, works, and routes toward a down-regulating landing where designed. This directly tests both safety invariants.
3. **Override:** reject the suggested pathway; confirm free choice works.
4. **Offline (once PWA layer confirmed built):** complete INTEGRATE offline; confirm queue-and-flush to Supabase on reconnect.
5. **Device matrix minimum:** desktop Chrome + iOS Safari (the known degrader) + one Android browser.
6. **Voice check:** any changed strings re-pass the eight rules in `innerally-copy-and-voice`.

## Hypothesis backlog (explicitly unvalidated — never present as fact)

| ID | Hypothesis | Falsifiable test sketch |
|---|---|---|
| H1 | Fire-gazing entrains slower breathing without instruction | Measure breath rate during anchor vs. baseline; compare vs. explicit-instruction control |
| H2 | ≥8 self-assessment threshold correctly splits Success/Support | Distribution of ratings + user-reported fit at each branch |
| H3 | Body-first entry is usable while dysregulated | Task completion + think-aloud in the selection step |
| H4 | Two-axis routing suggestions feel right often enough | Override rate + post-session fit rating |
| H5 | Users prefer speaking over typing in INTEGRATE reflection | Probe during first research test (the deferred NVC feature is the eventual vehicle; H5 evidence informs its revival) |

## First user-research test (scoped decision of record)

Scope: **the selection step only** (body location + energy level), voice-interaction testing included; probe speak-vs-type preference for INTEGRATE (H5). Deliberately narrow — do not scope-creep the first test into a full-app evaluation. Success looks like: observed completion of selection by target users, friction points logged verbatim, H3/H5 evidence collected. Method notes: participants may be emotionally activated by the subject matter even in a test setting — the facilitation guide must include breaks, opt-outs, and no pressure to disclose; test artifacts containing participant emotional content are sensitive data (handle per `innerally-data-and-privacy` spirit).

## Adding automated tests

None exist yet (no test runner configured — `VERIFY: cat package.json`, see build skill). When introduced, priority order: (1) `pathwayAlgorithm.ts` mapping table (pure function, highest value/cost ratio), (2) SessionContext state transitions, (3) RLS policy tests via Supabase's SQL test patterns. Proposal for adding a test framework is a normal change (no special gate), but keep it out of pathway-copy surfaces.

## When NOT to use this skill
Research *methodology* (how a hypothesis graduates to accepted result) → `innerally-research-methodology`. Safety auditing of designs → `innerally-safety-audit-playbook`. Claims to the outside world → `innerally-external-positioning`.

## Provenance and maintenance
- Acceptance state verified against repo tree + live DB, 2026-07. Hypothesis backlog consolidated from PRD, audit doc, and decision record.
- Re-verify Phase 1 status: run the manual protocol and cite SQL evidence. `nvc_records`/NvcPrompt should remain ABSENT while the descope stands (`ls src/components/integrate/ | grep -i nvc` = empty).
- After each research test: move confirmed/refuted hypotheses out of the backlog with dates and evidence links.
