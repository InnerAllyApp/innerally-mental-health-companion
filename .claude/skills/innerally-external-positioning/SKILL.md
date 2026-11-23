---
name: innerally-external-positioning
description: How InnerAlly is presented to the outside world — portfolio narrative, what is genuinely novel vs. known practice, what may be claimed at each evidence level, and the mandatory disclaimers for a mental-health-adjacent product. Load when writing portfolio copy, case studies, README text, LinkedIn/blog posts, interview prep material, or any externally visible description of the project.
---

# InnerAlly External Positioning

InnerAlly is simultaneously a product and S.N.'s PM portfolio artifact. External writing therefore carries double stakes: an overstated claim is both a product integrity problem and a professional credibility problem in front of exactly the audience (hiring managers, senior PMs) most skilled at detecting oversell. The discipline: **the judgment IS the story.** The rewrite, the audits, the cut scope, the drift discovered and corrected — these demonstrate more PM skill than any feature claim.

## What is genuinely novel vs. known practice (claim accordingly)

| Element | Status | Safe claim shape |
|---|---|---|
| Fire-gazing anchor: breathing entrainment with no instruction | Novel interaction pattern, **unvalidated** | "Designed to…/hypothesized to…" — never "proven to calm users" until H1 evidence exists |
| Sequence-as-intervention (ANCHOR→ENGAGE→INTEGRATE→REFLECT ordering) | Novel-ish product articulation of known therapeutic staging | "Applies regulation-before-reflection staging as a product structure" |
| Body-first, two-axis entry (location × energy) | Distinctive vs. mood-tracker convention | "Bypasses cognition-first check-ins" — contrast is fair; superiority claims need evidence |
| Suggest-don't-dictate routing; misroutes made safe at pathway layer | Sound design practice, well-executed | Describe as deliberate tradeoff (great case-study material) |
| Invitational voice system, safety invariants, choice minimalism | Known trauma-informed practice, rigorously applied | "Trauma-informed design principles applied systematically" |
| PWA/offline/local-audio decisions | Standard engineering, well-reasoned for audience | Frame as requirements-driven judgment |

## Claims ladder (matches the built→done→validated ladder in `innerally-validation-and-qa`)

- **Designed** — storyboard/spec exists → may describe the design and its rationale.
- **Built** — in the repo at a commit → may say "implemented"; cite honestly what's implemented (SOOTHE only, as of 2026-07).
- **Validated** — real-user evidence → only then outcome language ("users completed…", "reduced…").
- Hard rule inherited from the decision record: the *"certify a 90% useful rate from the desk"* framing was explicitly rejected — never manufacture certainty percentages without measurement.

## Mandatory framing for a mental-health-adjacent product

- InnerAlly is a self-regulation support tool, **not therapy, not a medical device, not crisis care**; external copy must not imply diagnosis, treatment, or outcomes.
- Never describe the crisis guard as a crisis *service*; it is a data-handling protection.
- Framework attributions stay accurate: "informed by" Shade's Big Trust and Neff's self-compassion research — not "endorsed by."
- No screenshots or examples containing anything resembling real user emotional content.

## Portfolio story arcs that are already evidence-backed (safe to tell now)

1. **The rewrite as PM judgment** — V1 scope sprawl → 3-week fix spiral → deliberate stop → design phase → V2 with 8→2 choice reduction (commits tell it: 49 in Sept, `2790d99` in Feb).
2. **The drift investigation** — PRD claimed a component that never existed; archaeology found it; migration discipline adopted. (Meta-story: how the PM builds systems that keep docs honest.)
3. **Tradeoff audits as artifacts** — the audit method itself, with the "Not sure" style worked examples.
4. **Requirements from empathy** — PWA standalone/offline/local audio derived from the target user's state, not tech preference.

## When NOT to use this skill
Internal docs → `innerally-docs-and-writing`. In-app copy → `innerally-copy-and-voice`. Deciding whether something is validated → `innerally-validation-and-qa`.

## Provenance and maintenance
- Novelty assessments and claim rules per S.N.'s decision record and verified repo state, 2026-07.
- Re-verify the "SOOTHE only" scope statement before publishing anything: `ls src/components/anchor src/components/engage`.
- When any hypothesis (H1–H5) gains evidence, upgrade its row here in the same session.
