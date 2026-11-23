---
name: innerally-research-methodology
description: How a hunch becomes an accepted result in InnerAlly — the evidence bar, hypothesis-predicts-before-running discipline, the idea lifecycle — plus the research frontier: the open problems where this project could genuinely advance the state of the art, each with concrete first steps in this repo and a falsifiable milestone. Load when designing experiments or user research, evaluating whether an idea is worth building, or writing anything that claims novelty or effect.
---

# InnerAlly Research Methodology & Frontier

## The evidence bar

An idea is **accepted** here when: (1) one mechanism explains ALL observations, including the negative ones — cherry-picking confirmations is the disqualifier; (2) it survived an assigned adversarial pass ("argue this result is an artifact" is a required step, not optional); (3) its prediction was written down **before** the data came in. Predict numbers/observables first, then run — a post-hoc "as expected" is worth nothing. This mirrors the project's founding lesson: the desk-certainty framing ("certify 90% useful") was rejected precisely because it manufactured confidence without measurement.

## Idea lifecycle

**Hunch → Hypothesis (falsifiable, written, predicted observable) → backlog entry (`innerally-validation-and-qa` H-table) → cheapest discriminating test → evidence review (incl. adversarial pass) → adopted (design/PRD updated, claim ladder upgraded) OR retired (archaeology entry: what was tried, why it failed, so it's never re-fought).** Retirement with documentation is a success outcome, not a failure. Where good ideas historically came from in this project: therapeutic literature translated into interaction mechanics (fire-gazing from entrainment research), and constraint pressure (PWA limits → sprite-sheet pipeline) — not feature brainstorms. Weight sources accordingly.

## Research-with-humans rules (binding)

Participants may be emotionally activated by the subject matter itself. Every study: informed opt-out at any moment, no pressure to disclose, breaks built in, debrief with resources. Participant emotional content is sensitive data — minimal capture, secure handling, never in portfolio materials. Studies are product-direction work: design goes to S.N. before recruitment (Rule 4).

## The frontier — where this project could pass the state of the art

### FR-1: Instruction-free breathing entrainment (the flagship)
- **Why current SOTA falls short:** mainstream apps (breathing timers, guided meditations) rely on explicit instruction, which fails exactly the users who most need help — instructions demand executive function and can provoke resistance in dysregulated states.
- **This project's asset:** the fire-gazing anchor already embeds a breathing cadence in an organic flame with zero instruction — a testable artifact, not a paper idea.
- **First three steps in this repo:** (1) parameterize the flame's breath cadence in `src/components/anchor/FireGazing.tsx` so cadence is an experimental variable; (2) add opt-in, session-scoped self-report capture at anchor exit ("did your breathing change?" — invitational voice) writing to `events`; (3) pilot protocol (n≈5–8): observed/self-reported breath rate during anchor vs. 60s baseline, fire-with-cadence vs. fire-with-randomized-motion as control.
- **You have a result when:** a pre-registered prediction of the form "median self-reported/observed breath slowing ≥X in cadence condition vs. control" is met — or cleanly refuted, which retires H1 with documentation. Either outcome is publishable as a case study.

### FR-2: Dysregulation-first UX as a measurable design system
- **Why SOTA falls short:** "trauma-informed design" is mostly principles lists; almost nothing measures whether an interface is *usable while dysregulated*.
- **Asset:** InnerAlly's invariants (choice ≤3, exits, no time signals) are concrete, violable, and therefore testable; the selection step is a minimal instrument.
- **First steps:** (1) define completion + friction metrics for the selection step; (2) run the already-scoped first research test (selection only, speak-vs-type probe); (3) publish the audit method + results as a framework case study.
- **Result when:** the study yields metricized findings that revise at least one invariant or confirm it against a stated prediction.

### FR-3: Two-axis somatic routing validity
- **Why SOTA falls short:** mood-picker taxonomies assume emotional granularity that dysregulated users lack; nobody validates routing quality of body-based entry.
- **Asset:** `pathwayAlgorithm.ts` is a pure, auditable mapping; override behavior is naturally instrumentable via `events`.
- **First steps:** (1) log suggestion-vs-choice (override rate) per body×energy cell; (2) add post-session one-tap fit signal; (3) after N sessions, identify the worst-fitting cells and let S.N. decide design response.
- **Result when:** override/fit data either validates the mapping (override < stated threshold) or identifies specific cells to redesign — with the threshold predicted before looking.

## When NOT to use this skill
Routine QA → `innerally-validation-and-qa`. External claims about any frontier result → `innerally-external-positioning` (claims ladder applies). Building the instrumentation → normal change control.

## Provenance and maintenance
- Frontier assessments as of 2026-07; SOTA characterizations are the project's working view, not literature review — before publishing any FR result, do a fresh scan for prior art.
- On FR result (positive or negative): update H-table, archaeology, and positioning in the same session.
- Re-verify FR-1 step 1 feasibility: read `src/components/anchor/FireGazing.tsx` (cadence may already be parameterized — VERIFY before building).
