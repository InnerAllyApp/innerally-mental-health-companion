import { useEffect, type MutableRefObject } from 'react';

/** Fade length for pausing and continuing. Kept within the audited 0.5–1 s range. */
export const AUDIO_FADE_SECONDS = 0.6;

/**
 * Fades a screen's audio out and suspends it while `frozen`, then resumes and fades it back
 * in. This replaces the instant AudioContext.suspend()/resume() cut, so a layer like thunder
 * can't snap back in at full volume (PauseToggle safety audit, 2026-11-20).
 *
 * `masterRef` must be a GainNode that every sound on the screen passes through on its way to
 * `ctx.destination`. Per-layer gains stay untouched, so the soundscape's own layering ramps
 * aren't disturbed.
 */
export function useAudioFreeze(
  ctxRef: MutableRefObject<AudioContext | null>,
  masterRef: MutableRefObject<GainNode | null>,
  frozen: boolean,
) {
  useEffect(() => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master || ctx.state === 'closed') return;

    const rampTo = (target: number) => {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(target, now + AUDIO_FADE_SECONDS);
    };

    if (frozen) {
      rampTo(0);
      // Suspend only once the fade has finished. If the user continues before then, the
      // cleanup cancels the suspend and the fade-in below takes over from the current level.
      const suspendTimer = setTimeout(() => {
        if (ctx.state === 'running') ctx.suspend().catch(() => {});
      }, AUDIO_FADE_SECONDS * 1000);
      return () => clearTimeout(suspendTimer);
    }

    ctx
      .resume()
      .then(() => {
        if (ctx.state !== 'closed') rampTo(1);
      })
      .catch(() => {});
  }, [ctxRef, masterRef, frozen]);
}
