# Safety audit: PauseToggle

**Date:** 2026-11-20
**Method:** `innerally-safety-audit-playbook` (three-dimension audit)
**Feature:** `src/components/shared/PauseToggle.tsx`, as used in `FireGazing.tsx` (Anchor) and `LayeredSoundscapeSoothe.tsx` (Engage)
**Commit audited:** `85838e4` (feat(soothe): Rive animations, pause control, PWA offline support)
**Verdict:** **BLOCK** as placed, accepted by S.N. on 2026-11-20. It becomes PASS WITH CONDITIONS once the conditions below ship in the same change.

## What the feature does

PauseToggle is a single button in the top-right corner of the Anchor screen (fire gazing) and the Engage screen (SOOTHE soundscape). One tap pauses the Rive animation, suspends the Web Audio context, and holds the `Timer` countdown. On Engage it also holds the timeline that adds sound layers.

- **Anchor:** the button appeared 60 s after the screen mounted (wall-clock `setTimeout`).
- **Engage:** the button appeared once 60 s of soundscape had played (`elapsed >= 60`; time spent paused doesn't count).

A pause has no time limit.

## Dimension 1: State safety

| Arrival state | Demand on the user | Finding |
|---|---|---|
| Hyper-aroused | One optional tap | ✅ Lets the user stop the stimulus. ⚠️ `AudioContext.suspend()`/`resume()` cut the sound instantly. On Engage, the thunder layer can snap back in at its full layered volume, which could startle. |
| Hypo-aroused | Finding and pressing a small, faint control | ⚠️ The target is about 28 px tall, `text-xs`, at 50 % white. That's below the 44 px minimum and hard to see with low energy. |
| Dissociative | Noticing that the screen has stopped | ⚠️ A paused screen shows only a label change and a frozen animation. There's no orienting or grounding text, so the user can be left on a silent, still screen. |
| Crisis-adjacent | — | ❌ Pause is the only control on the screen, and nothing on the screen leads to help (see Dimension 2). |

## Dimension 2: Invariant compliance

- **Always-visible exit: FAIL.** Anchor and Engage (once playing) have no exit. For the first 60 s there was no control at all, and after that the only control was Pause. **Pause is not an exit and must not be counted as one.** A paused screen with no way out is register risk R2 (trapped). PauseToggle didn't cause this, but the audit covers every beat the feature touches, and any invariant violation is an automatic BLOCK (change-control Rule 3).
- **Calming landing:** ✅ not affected. Pausing doesn't end the pathway.
- **At most 3 choices per screen:** ✅ only 1.
- **Suggest, don't dictate:** ✅ the control is optional.
- **The 60-second delay before the toggle appeared** had no documented rationale and lengthened the stretch with no controls. It was surfaced to S.N. as a Rule 4 decision.

## Dimension 3: Voice and framing

- **Labels:** "Pause" / "Resume" were never approved. They were committed inside a code change in the July 2026 snapshot (Rule 1).
- **R7 (time pressure):** a visible `m:ss` countdown (`Timer`) sat directly above the toggle on both screens, and Engage also showed a progress bar along the bottom edge. The copy rules say `Timer.tsx` is for internal pacing, not a user-facing countdown. Both were pre-existing, and the toggle drew the eye to the countdown corner.

## Accessibility (outside the playbook)

`aria-pressed` combined with a label that changes ("Pause" ↔ "Resume") makes screen readers announce "Resume, toggle button, pressed". Use a fixed label with `aria-pressed`, or a changing label without it.

## Risk register

| Risk | Result |
|---|---|
| R1 Choice overload | ✅ |
| R2 Trapped feeling | ❌ no exit on the beats the feature touches |
| R7 Time pressure | ❌ pre-existing visible countdown and progress bar, made more prominent by the toggle |
| R9 Autonomy violation | ✅ |

## Conditions for PASS WITH CONDITIONS (all in one change)

1. An always-visible exit on Anchor and Engage from the first second, routed through a calming landing with the 988 line (also covers IdentityMessage and SelfAssessment; follow-up item 8).
2. Hide the visible countdown and progress bar.
3. A 0.5–1 s audio fade on pause and continue.
4. Tap targets of at least 44 px with higher contrast for corner controls.
5. A calm line of copy shown while paused.
6. Fix the `aria-pressed` and changing-label conflict.

## Decisions of record (S.N., 2026-11-20)

- **Verdict:** BLOCK accepted.
- **Copy, toggle labels:** "Pause" / "Continue" (variant C). "Resume" is retired.
- **Copy, offline banner line 1:** "You're offline for now. The app will reconnect on its own when your connection returns." (variant C). Variant B ("Your place is safe…") was rejected because session data is not preserved while offline.
- **Rule 4:** drop the 60-second delay; all controls show from the start.
- **Rule 4:** hide the visible countdown and progress bar on Anchor and Engage. `Timer` stays for internal pacing only.
- **Still to approve before building:** exit label and routing, and the paused line.
