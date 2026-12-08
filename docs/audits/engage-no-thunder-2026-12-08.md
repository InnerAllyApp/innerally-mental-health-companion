# Audit note: "No thunder" option on Engage setup

**Date:** 2026-12-08
**Surface:** Engage setup screen (SOOTHE, `LayeredSoundscapeSoothe.tsx`)
**Trigger:** change-control Rule 2 (a new user choice)
**Decision of record (S.N., 2026-12-04, wording confirmed 2026-12-08):** the thunder choice becomes "No thunder · A low rumble · A full rumble". The default is "A low rumble". The Feelings and Needs sections and "Suggest for me" are removed.

## What changed

| Before | After |
|---|---|
| "Thunder intensity": Too intense (0.04) · Just right (0.15, default) · Too quiet (0.25) | "Thunder": No thunder (layer skipped) · A low rumble (0.04, default) · A full rumble (0.15) |
| Saved as `thunder_intensity` | Saved as `thunder_level` (`none` / `low` / `full`). Existing stored rows are untouched. |

## Three-dimension check

- **Hyper-aroused user:** "No thunder" removes the most startling stimulus in the scene. The default moves to the quietest audible level. The loudest option (0.25) is gone, so the ceiling is now the old default.
- **Hypo-aroused / shut-down user:** no new decision load. One tap, or none at all, since the default works without choosing. With Feelings and Needs gone, Start no longer waits on any selection.
- **Agency and wording:** the labels describe the sound, not the user's reaction. The old "Too intense / Too quiet" implied the user's response was wrong, the same pattern rejected for the energy labels. All three options are offered as equals, with no option labeled as recommended.

## Risks

- **R2 Trapped feeling:** unchanged. Step away stays visible on setup and on the running scene.
- **Startle (thunder):** reduced. There is a lower default and a full opt-out, and the 3s fade-in is unchanged.
- **Scene text:** with "No thunder", the 2–4 min line stays "Listen to the rain..." and never says "Thunder joins the rain...". No new copy.

## Verdict

**PASS.** The change only lowers or removes a stimulus and adds no new copy beyond the approved labels.
