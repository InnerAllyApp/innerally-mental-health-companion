# InnerAlly Skill Library

Operational knowledge for carrying InnerAlly forward — written for Sonnet-class AI sessions and human collaborators/reviewers alike. Authored 2026-07 from verified ground truth (full commit history, GitHub file tree, live database queries), following a discovery phase documented in the project record.

**Session start protocol:** load `innerally-change-control` + `innerally-architecture-contract`, then whatever the task needs. When any doc contradicts the repo, the repo wins.

## Inventory

| Skill | One line |
|---|---|
| `innerally-change-control` | The six non-negotiable rules, their incidents, and what gates what. Load first, always. |
| `innerally-architecture-contract` | Load-bearing decisions, safety invariants, the V2-active vs V1-quarantined file map, known weak points. |
| `innerally-failure-archaeology` | Every settled battle (F-1…F-9) as symptom→cause→evidence→status, so none is re-fought. |
| `innerally-regulation-domain-reference` | The nervous-system theory behind the product, exactly as applied here. |
| `innerally-copy-and-voice` | The eight voice rules with ✅/❌ pairs; the copy approval workflow. |
| `innerally-safety-audit-playbook` | The three-dimension audit method + master risk register (R1–R10) + verdict criteria. |
| `innerally-data-and-privacy` | VERIFIED live schema (incl. ghosts), RLS model, privacy commitments, migration procedure. |
| `innerally-build-and-run` | Environment from scratch, toolchain discipline, dual-lockfile and types-drift traps. |
| `innerally-debugging-playbook` | Symptom→triage table with discriminating experiments for known failure modes. |
| `innerally-validation-and-qa` | Evidence bar, honest Phase 1 acceptance status, manual test protocol, hypothesis backlog H1–H5. |
| `innerally-docs-and-writing` | Documents of record, storyboard/PRD templates, reconciliation discipline, house style. |
| `innerally-external-positioning` | Novel-vs-known table, the claims ladder, mental-health framing rules, evidence-backed story arcs. |
| `innerally-campaign-close-the-gap` | EXECUTABLE gated campaign for the hardest live problem (PRD reconciliation incl. NVC descope, schema backfill as migrations, ghost retirement). Includes `scripts/verify-state.sh`. |
| `innerally-research-methodology` | How hunches become accepted results; the research frontier FR-1…FR-3 with falsifiable milestones. |

## Maintenance covenant

Each skill ends with "Provenance and maintenance" containing one-line re-verification commands for anything that can drift. A session that changes reality (code, schema, docs) updates the affected skill **in the same session**. Facts live in exactly one skill; siblings cross-reference.
