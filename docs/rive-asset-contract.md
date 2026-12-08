# Rive asset contract: Anchor and Engage

**Applies to:** the fire animation (Anchor, `FireGazing.tsx`) and the soundscape scene (Engage, `LayeredSoundscapeSoothe.tsx`). The art is made in Blender, exported or rebuilt in Rive, and shipped as `.riv` files.
**Set:** 2026-11-22, alongside the PauseToggle safety batch (see `docs/audits/pausetoggle-2026-11-20.md`).

These rules keep the safety controls visible and the scenes calm. The controls sit on top of the art; the art must never compete with them.

## 1. Safe zones (keep clear of focal detail)

Measurements are in CSS pixels from the viewport edge, and they hold at every screen size, phone width included.

| Zone | Where | Size | What sits there |
|---|---|---|---|
| **Top-left** | Top-left corner | 192 × 96 px | **Step away**, the always-visible exit (44 px tall, inset 24 px) |
| **Top-right** | Top-right corner | 192 × 96 px | **Pause / Continue** (44 px tall, inset 24 px) |
| **Center band** | Middle of the screen | 360 px wide × 128 px tall | The paused line, "Paused. Continue whenever it feels right." On Engage this is also where the scene description sits ("Listen to the rain…"). |
| **Anchor, lower band** | 80–180 px above the bottom edge, full width | — | The opening instruction text, which fades out after about 6.5 s |
| **Engage, bottom-left** | Bottom-left corner | 320 × 56 px | The layer chips (rain, thunder, wind, birds) |

**While offline**, a banner appears across the top of the screen and both corner controls move down by its height (about 70–110 px, depending on screen width). Treat the top corners as clear down to **200 px** to cover that case.

**Inside a safe zone the art must be:**
- **Dark and low-detail**, with no bright flame tips, lightning, sky highlights or high-contrast edges. The corner controls are white text on a translucent white pill, so the art behind them needs to stay dark (roughly below 30 % luminance) for the labels to stay readable.
- **Still or very slow.** Nothing should move in a way that draws the eye to a corner.
- **Free of anything that looks tappable**, such as button-like shapes or icons.

**How each canvas maps to the screen:**
- **Anchor:** the canvas is centered, up to 448 px wide and 60 % of the viewport tall, with `Fit.Contain`. On phones it spans the full width, but its top edge sits about 20 % of the way down, below the corner controls. Keep the artboard's top-left and top-right corners empty anyway, so it's safe on short screens.
- **Engage:** the canvas fills the whole viewport with `Fit.Contain`, so **the artboard's corners sit directly under the controls.** Design the artboard with the corner safe zones built in, at about 25 % of the width × 15 % of the height in each top corner.

## 2. Pausing and freezing

- **Pause, Continue and the step-away panel all call `rive.pause()` / `rive.play()`**, so the scene can freeze on **any frame**. Every frame must look calm when frozen: no mid-flash lightning, no frame that reads as a jump or a scare.
- **The paused line sits on top of the frozen frame**, in the center band, so that band needs to stay dark behind it.

## 3. Motion and timing (these count as content, not just style)

- **No flashing:** nothing may flash more than 3 times in any one-second period (WCAG 2.3.1). Lightning on Engage should glow or swell, not strobe.
- **Breathing cadence:** the fire on Anchor is the breathing cue. The previous animation used a **5-second** expand/contract cycle. Changing the cadence is a timing change on a regulation surface, so it needs a safety audit and S.N.'s approval (safety-audit playbook).
- **Reduced motion:** with `prefers-reduced-motion` on, the animation doesn't play and a static gradient is shown instead, so a scene must never be needed to understand the screen.
- **Layer build-up:** the Engage scene should follow the audio timeline (rain from the start, thunder at 2 min unless "No thunder" was chosen, wind at 4 min if chosen, birds at 5 min) without abrupt visual jumps.

## 3a. Scene inputs (Engage)

The Engage scene takes **start-time inputs only**, all chosen on the setup screen before the scene begins:

| Input | Values | Effect |
|---|---|---|
| Wind | on / off | Wind layer joins at 4 min when on |
| Thunder level | `none` / `low` / `full` ("No thunder" / "A low rumble" / "A full rumble"; default `low`) | `none` skips thunder entirely, with no lightning, glow or rumble visuals; `low` and `full` differ in audio volume (0.04 / 0.15), and the visuals may scale with them |

**There are no mid-scene choice states.** The scene never asks the user to decide anything once it's running, and the art must not include prompts, choice screens or anything that looks like one. The only controls during the scene are Step away and Pause. If these inputs are ever wired into a state machine, record the state machine and input names here (see §5).

## 4. Sound

The `.riv` files carry no audio. All sound is produced in code with Web Audio. **Any new sound layer** (for example, a stream) must connect to the screen's master gain node, never directly to `ctx.destination`. Otherwise it won't fade out on Pause or Step away (see `src/hooks/useAudioFreeze.ts`).

## 5. Files and delivery

- **Location:** `.riv` files go in `public/rive/`. Both screens currently point at `public/rive/sample.riv`, through the `FIRE_RIV_SRC` and `SCENE_RIV_SRC` constants at the top of each component.
- **Renaming:** if the real files get new names (e.g. `fire.riv`, `soothe-scene.riv`), update those constants **and** `scripts/verify-state.sh`, which still checks for `sample.riv` in four places.
- **Size:** keep each file **under 4 MB**, the PWA's per-file precache limit (`maximumFileSizeToCacheInBytes` in `vite.config.ts`). A larger file won't work offline.
- **Artboards and state machines:** a state machine can be passed to `RiveAnimation` through its `stateMachines` prop. If you add one, record its name here.
