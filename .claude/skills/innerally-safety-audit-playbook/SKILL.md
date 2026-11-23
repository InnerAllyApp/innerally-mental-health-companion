---
name: innerally-safety-audit-playbook
description: The step-by-step method for auditing any new or changed InnerAlly feature against emotional-safety risk — the three-dimension audit, the master risk register, and the pass/block criteria. Load whenever a task adds or changes a user choice, a pathway beat, copy with behavioral implications, timing/animation cadence, or anything gated by change-control Rule 2.
---

# InnerAlly Safety Audit Playbook

The audit exists because "safety ensured" ≠ "designed to be safer." Emotional safety here is an ongoing practice confirmed by real users, not a pre-build certification. This playbook makes the practice repeatable by any session.

## When an audit is mandatory

- Any new/changed **user choice** (change-control Rule 2)
- Any new/changed **pathway beat** or reordering of the arc
- Copy changes with behavioral implication (routing suggestions, thresholds, exits)
- Animation **timing/cadence** changes on regulation surfaces (entrainment is content)
- Anything touching the crisis guard, persistence of sensitive content, or the two safety invariants

## The three-dimension audit

Run the feature through all three lenses. Write the answers down — the audit artifact is the deliverable.

**Dimension 1 — State safety.** For each of the states a user might arrive in (hyper-aroused / hypo-aroused / dissociative / crisis-adjacent), ask: what does this feature *demand* of the user (reading load, decisions, inward attention, fine motor)? Can it trap, rush, or grade them? A feature must be non-harmful in **every** state, because routing is knowingly lossy and misroutes are made safe at the feature layer, not the routing layer.

**Dimension 2 — Invariant compliance.** Exit visible on every beat this feature touches? Down-regulation landing preserved on every path out, including early exit? Choice count on any single screen ≤3? Suggestion-not-dictation preserved? Any "temporary" violation = automatic BLOCK (Rule 3).

**Dimension 3 — Voice and framing.** All strings pass the eight rules in `innerally-copy-and-voice`? No success/failure framing on assessment outcomes? No time signals introduced (including implicit ones: progress bars that visibly race, auto-advancing steps)?

## Master risk register (check proposals against these known risks)

| # | Risk | Where it bites | Standing mitigation |
|---|---|---|---|
| R1 | Choice overload | Any screen | ≤2–3 choices; binary-door pattern |
| R2 | Trapped feeling | Modals, sequences, animations | Always-visible exit |
| R3 | Ending activated | RELEASE/MOBILIZE especially | Guaranteed down-regulation landing |
| R4 | Failure framing | INTEGRATE self-assessment | Support path = continuation, never remediation |
| R5 | Prolonged interoception | Body-attention features | Brief, concrete prompts; external orienting available (GROUND) |
| R6 | Instruction resistance | Breathing/relaxation content | Entrainment & metaphor instead of imperatives |
| R7 | Time pressure | Timers, progress UI | No user-facing countdowns or urgency copy |
| R8 | Sensitive-data exposure | NVC text, voice memos, crisis flags | RLS user-scoping; crisis persistence guard; see `innerally-data-and-privacy` |
| R9 | Autonomy violation | Routing, gating | Suggest-don't-dictate; no hard prerequisite gates (TRANSFORM uses soft on-ramp) |
| R10 | Re-triggering via recall | Anything surfacing past sessions/content | Surface only on explicit user request |

## Verdicts

- **PASS** — all three dimensions clear; attach the written audit to the change.
- **PASS WITH CONDITIONS** — clear only if named mitigations ship in the same change; list them.
- **BLOCK** — violates an invariant or introduces an unmitigated register risk; route back to S.N. with the audit as the explanation. Blocking is a normal, expected outcome — velocity never overrides (Rule 3).

## Worked micro-example

*Proposal: add a third option "Not sure" to the energy-level screen.*
D1: reduces demand for ambivalent users (good) but adds a decision for everyone (load). D2: choice count goes 2→3 — at the ceiling, allowed. Where does "Not sure" route? If it needs a new default pathway, that's a product-direction call (Rule 4 → S.N.). D3: label must not imply the user is failing to know themselves. Verdict: PASS WITH CONDITIONS at best; direction question goes to S.N. first.

## When NOT to use this skill
Pure refactors with zero user-visible/behavioral change need no audit (still note them per change-control). For *why* the risks are risks, use `innerally-regulation-domain-reference`. For technical failure triage, use `innerally-debugging-playbook`.

## Provenance and maintenance
- Method derived from pathway-tradeoff-audit.md and S.N.'s working practice (2025-12 → 2026-07); register consolidates risks named across the audit, PRD, and storyboards.
- Add new risks to the register when user research or incidents surface them; date each addition.
- Re-verify the register still matches live invariants after any PRD revision: diff this file's R-list against the PRD's safety section.
