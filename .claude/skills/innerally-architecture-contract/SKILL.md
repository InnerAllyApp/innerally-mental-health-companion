---
name: innerally-architecture-contract
description: The load-bearing design decisions of InnerAlly, the safety invariants that must always hold, the two-era codebase map (V2 active vs V1 quarantined files), and known weak points. Load before writing or modifying any code, when deciding whether a file is safe to build on, or when a doc claim conflicts with what you find in the repo.
---

# InnerAlly Architecture Contract

## The one-paragraph system

User selects a **body location** then an **energy level** ("Overwhelming" / "Low Energy" — never "Too much"/"Too little"). `pathwayAlgorithm.ts` maps that pair to a **suggested** regulation pathway — SOOTHE, RELEASE, GROUND, MOBILIZE, or TRANSFORM — which the user may override (suggest-don't-dictate). Each pathway runs the arc **ANCHOR → ENGAGE → INTEGRATE → REFLECT**. Session state lives in `SessionContext.tsx`; persistence targets Supabase (Postgres + RLS). Only SOOTHE is implemented (Phase 1).

## Safety invariants — MUST hold in every shipped state

1. **Always-visible exit.** Every beat of every pathway shows an exit affordance. No modal, animation, or step may trap the user.
2. **Guaranteed down-regulation landing.** No pathway may end on an activated state; every path (including early exit where feasible) routes through a calming landing before ending.
3. **Suggest, don't dictate.** Routing output is a suggestion the user can override; never auto-advance the user into a pathway.
4. **Crisis persistence guard.** Content flagged in a crisis context is exempt from normal persistence/analytics treatment (see `innerally-data-and-privacy`).
5. **Choice minimalism.** 2–3 choices max per screen. Adding choices is gated (change-control Rule 2).

If a task cannot be completed without breaking one of these, the task stops and goes back to S.N.

## Load-bearing decisions and why

| Decision | Why (short) | Status |
|---|---|---|
| Web-first PWA, not native | Lovable pivot: mobile-native path collided with tooling; PWA standalone mode removes browser chrome + supports offline — requirements for this audience, not polish | Settled |
| Supabase-primary persistence (was localStorage-primary) | Cross-device continuity + research data; localStorage kept only as offline fallback queue | Settled |
| Baked sprite-sheets (Blender) driven by Rive, not live 3D | Real-time 3D in a PWA won't hold 60fps on mobile | Settled; pipeline unbuilt |
| Rive **web** runtime `@rive-app/react-canvas` | The React Native Rive runtime was nearly adopted by mistake — wrong platform | Settled |
| Soundscape audio hosted locally | V1's external links broke repeatedly (see `innerally-failure-archaeology` F-2) | Settled |
| Self-assessment ≥8 → Success path, else Support path | Explicit hypothesis, not validated | **Hypothesis** |
| Fire-gazing anchor: passive breathing entrainment without instruction | Most innovative component; efficacy unproven | **Hypothesis** |

## Two-era codebase map (verified against file tree, 2026-07)

**V2 active surface — safe to build on:**
```
src/components/selection/  BodyLocationSelector, EnergyLevelSelector, PathwaySuggestion
src/components/anchor/     FireGazing
src/components/engage/     LayeredSoundscapeSoothe
src/components/integrate/  IdentityMessage, SelfAssessment, SuccessPath, SupportPath
src/components/shared/     ProgressIndicator, Timer
src/contexts/SessionContext.tsx    src/lib/pathwayAlgorithm.ts
src/pages/ Index, SelectBody, SelectEnergy, Suggestion, Anchor, Engage, Integrate
```

**V1 QUARANTINE — read-only, never extend (change-control Rule 5):**
```
src/components/VisionBoard.tsx        src/components/AffirmationCard.tsx
src/hooks/useIntentions.tsx           src/hooks/useUserSession.ts
src/hooks/useInnerAllyAI.tsx          src/services/aiService.ts
supabase/functions/ai-chat/           supabase/functions/voice-memo-choice/
DB tables: intentions, posts, user_sessions
```

**Shared/uncertain era — verify imports before classifying:**
`AuthButton.tsx`, `useAuth.tsx`, `Auth.tsx`, `HeroSection.tsx`, `Privacy.tsx`, `PrivacyPage.tsx`. Auth is required by V2, so these are likely live; confirm with the grep in Provenance before extending.

## Known weak points (state them, don't hide them)

- **`NvcPrompt.tsx` and `nvc_records` do not exist**, despite PRD §1.1 claiming otherwise. Resolution (2026-07): NVC feature DEFERRED by S.N. scope decision — do not build it; the PRD correction is a campaign step (`innerally-campaign-close-the-gap`).
- **Schema drift:** repo migrations describe only the V1 schema; V2 schema state lives only in the live database. Rule 6 fixes this going forward.
- **Undocumented OpenAI integration** (`ai-chat` edge function + `useInnerAllyAI` + `aiService.ts`) still present; V2 PRD is silent on it. Quarantined pending retirement decision.
- **Two lockfiles** (`bun.lockb` and `package-lock.json`) coexist — a drift trap; see `innerally-build-and-run`.
- **iOS Safari degrades immersive elements** (audio autoplay limits, codec behavior) — see `innerally-debugging-playbook`.
- Only SOOTHE exists; the other four pathways have storyboards/design language but no code.

## When NOT to use this skill
For the *story* of how the architecture got this way, use `innerally-failure-archaeology`. For therapeutic rationale behind the pathway design, use `innerally-regulation-domain-reference`. For rules about *changing* anything here, use `innerally-change-control`.

## Provenance and maintenance
- File map verified against GitHub tree API 2026-07; DB tables verified via `pg_tables` in Supabase SQL editor 2026-07 (all six have `rowsecurity=true`).
- Re-verify quarantine is unreferenced by V2 code: `grep -rn "useIntentions\|useUserSession\|VisionBoard\|AffirmationCard\|aiService\|useInnerAllyAI" src/ --include="*.tsx" --include="*.ts" | grep -v "src/hooks/useIntentions\|src/hooks/useUserSession\|src/components/VisionBoard\|src/components/AffirmationCard\|src/services/aiService\|src/hooks/useInnerAllyAI"` — output should be empty; any hit means quarantine is leaking.
- Re-verify current tables: run `SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname='public' ORDER BY tablename;` in Supabase SQL editor.
