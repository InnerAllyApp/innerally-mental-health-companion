---
name: innerally-docs-and-writing
description: InnerAlly's documents of record, the storyboard and audit templates, PRD maintenance rules (reconciliation discipline), and house style for engineering/portfolio writing. Load when creating or updating any project document, storyboard, PRD section, or session summary, or when unsure which doc is authoritative.
---

# InnerAlly Docs & Writing

## Documents of record (authority order)

1. **The repo** — since 2026-07, the single source of truth for code AND schema (migrations). When a doc contradicts the repo, the repo wins and the doc gets fixed (archaeology F-3 is the cautionary tale).
2. **InnerAlly_V2_Reconciled_PRD.md** — product spec. Known defect being corrected: §1.1 claims NvcPrompt exists (false; feature since deferred by scope decision 2026-07). PRD claims about *implementation status* must henceforth cite a commit hash or be phrased as intent.
3. **pathway-tradeoff-audit.md** — the safety/decision audit record.
4. **soothe-storyboard.md** — template storyboard; the pattern for RELEASE, GROUND, MOBILIZE, TRANSFORM (all still to be authored).
5. Reference docs: `rive-web-pwa.md`, `CLAUDE_PROMPTS.md`, `pathway-storytelling.md`, PWA Phase 1.5 addendum.
6. This skill library (`.claude/skills/`) — operational knowledge; each skill owns its facts (one home per fact; siblings cross-reference rather than duplicate).

## The storyboard template (seven fields per beat)

Every pathway beat is specified with: **(1)** Beat name & arc position (ANCHOR/ENGAGE/INTEGRATE/REFLECT), **(2)** User state assumed on entry, **(3)** Screen/interaction description, **(4)** Copy (draft, in voice — flagged for S.N. approval), **(5)** Exit behavior & where it lands, **(6)** Timing/animation notes (no user-facing time signals), **(7)** Safety notes (which register risks apply, mitigations). A storyboard is complete only when every beat has all seven fields and the pathway ends in a down-regulation landing. Use soothe-storyboard.md as the worked example.

## PRD maintenance rules

- **Reconciliation discipline:** when reality diverges from the PRD (scope cut, design change, drift discovered), update the PRD *in the same working session* and add a dated reconciliation note — never let the PRD describe a fictional app.
- Status language: "built" requires a commit hash; "designed" means storyboard exists; "planned" means backlog. Never "built and updated to spec" without evidence — that exact phrase caused F-3.
- Schema sections must match migration files, not dashboard memory.

## House style (dual audience: AI runbooks + human portfolio reviewers)

- Imperative runbook voice for procedures; short narrative "why" paragraphs where judgment matters — a hiring manager skimming should see product reasoning, not just commands.
- Define each term of art once at first use (e.g., "entrainment", "RLS").
- Tables for anything with 3+ parallel items; checklists for procedures.
- Date-stamp volatile facts `(verified 2026-07)`; mark unverifiable claims `VERIFY:` with the exact re-verification command.
- No oversell, anywhere: hypotheses stay labeled hypotheses (see `innerally-validation-and-qa`); this is doubly binding for portfolio-facing text (see `innerally-external-positioning`).
- Session summaries end with: changes made, rules near-triggered, VERIFY items resolved/created.

## When NOT to use this skill
User-facing copy → `innerally-copy-and-voice` (entirely different voice). Outward claims (portfolio, posts, papers) → `innerally-external-positioning`.

## Provenance and maintenance
- Doc inventory reflects project knowledge as of 2026-07; storyboard field list from soothe-storyboard.md.
- Re-verify doc inventory when docs move into the repo's `docs/` directory (contents unconfirmed — `VERIFY: ls docs/`).
- If a new document of record is created, add it to the authority list with its scope.
