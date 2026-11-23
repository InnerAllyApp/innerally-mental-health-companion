---
name: innerally-copy-and-voice
description: InnerAlly's voice rules for all user-facing text — invitational second-person present tense, acceptance-before-change, metaphor over instruction, no time pressure — with correct/incorrect examples and the approval workflow. Load whenever writing or editing ANY user-visible string: pathway copy, button labels, error messages, empty states, notifications, or component text.
---

# InnerAlly Copy & Voice

Every user-facing string is therapeutic surface. A dysregulated user reads differently: imperatives can trigger defiance or shame; time pressure re-activates; praise can ring hollow. Voice here is a safety system with a style guide's clothing.

**Gate first:** copy ships only with S.N.'s approval (change-control Rule 1). Your job is to draft *in voice* so approval is fast.

## The rules, each with a correct/incorrect pair

1. **Second person, present tense.** The app speaks to *you*, *now*.
   - ✅ "You might notice the warmth in your hands."
   - ❌ "Users often find warmth noticeable." / "You will feel calmer."

2. **Invitations, not imperatives.** Offer; never command. Watch for verb-first sentences.
   - ✅ "If it feels right, let your shoulders soften."
   - ❌ "Relax your shoulders." "Take a deep breath."

3. **Acceptance before change.** Meet the current state as valid *before* any move toward difference.
   - ✅ "This heaviness is here. It can stay as long as it needs. When you're ready, there's a next step."
   - ❌ "Let's get rid of that heaviness."

4. **Metaphor over instruction.** Imagery does the guiding so instructions don't have to.
   - ✅ "Like a fire settling into embers." (the flame's rhythm carries the breath cue)
   - ❌ "Inhale for 4 seconds, exhale for 6."

5. **No time signals.** No countdowns, durations, "almost done," or urgency anywhere in pathway copy. The `Timer.tsx` component is for internal pacing, not user-facing countdown display.
   - ✅ "Stay as long as you like."
   - ❌ "2 minutes remaining." "Quick check-in!"

6. **Witness, not cheerleader.** Acknowledge; don't celebrate, grade, or hype.
   - ✅ "You noticed something. That's the practice."
   - ❌ "Amazing job!! You crushed it! 🎉"

7. **Never frame the Support path as failure.** A <8 self-assessment routes to more support, described as continuation, not remediation.
   - ✅ "There's more here. Let's stay with it together."
   - ❌ "That didn't work — let's try again."

8. **Fixed vocabulary.** Energy levels are **"Overwhelming"** and **"Low Energy"** — never "Too much"/"Too little" (rejected: implies the user's feelings are wrong). Pathway names are SOOTHE, RELEASE, GROUND, MOBILIZE, TRANSFORM, capitalized as shown.

## Micro-copy patterns

| Surface | Pattern |
|---|---|
| Exit affordance | Always available, never guilt-laden: "Step away" / "Pause here" — never "Are you sure you want to quit?" |
| Errors | Own the failure, protect the user's state: "Something on our side needs a moment. Your place is safe." Never blame ("Invalid input"). |
| Empty states | Invitation, not instruction: "When you're ready, this space is yours." |
| Buttons | Verb-light, pressure-free: "Continue when ready" over "NEXT". Binary paths get two equal doors — no default highlighted, no "recommended" badge. |
| Routing suggestion | Suggest-don't-dictate phrasing: "SOOTHE might fit. You know best." |

## Workflow for a copy task

1. Read the surrounding pathway beat in the storyboard (soothe-storyboard.md defines the seven-field-per-beat format) so tone matches the arc position.
2. Draft 2–3 variants per string, each passing all eight rules.
3. Self-check against the ❌ examples above; especially scan for verb-first imperatives and time words (min, sec, quick, soon, almost).
4. Present variants to S.N. with a one-line rationale each. Do not commit until approved.

## When NOT to use this skill
Internal-only text (code comments, log messages, commit messages, docs for engineers) — use `innerally-docs-and-writing`. For *why* these rules are therapeutic, use `innerally-regulation-domain-reference`.

## Provenance and maintenance
- Source: established design language (S.N., 2025-12 → 2026-07), soothe-storyboard.md, pathway-storytelling.md, V2 PRD.
- The examples above are illustrative drafts in-voice, not shipped copy; shipped strings live in the components. Re-verify actual current strings before editing: `grep -rn "Overwhelming\|Low Energy" src/components/selection/` and read the target component in full.
- If S.N. approves copy that appears to bend a rule, record the exception here with date and rationale.

## Recorded exceptions

- **2026-07-18 — Crisis-resource copy may use imperatives (Rule 2 exception).** The `OfflineNotice` banner string "Need urgent support now? Call or text 988 (Suicide & Crisis Lifeline), or call 911 for emergencies." was approved by S.N. as written. Rationale: in crisis copy, directness is the accepted safety standard — ambiguity costs more than tone. Scope: crisis-resource directions only; all other surfaces keep invitational voice. Known constraint accepted at the same approval: 988/911 are US-only numbers.
