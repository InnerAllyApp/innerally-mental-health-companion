import { useEffect, useState, type ReactNode } from 'react';
import { useRive, Fit, Alignment, Layout, EventType } from '@rive-app/react-canvas';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

interface RiveAnimationProps {
  /** Path to the .riv file, served from public/ (e.g. "/rive/sample.riv"). */
  src: string;
  /** Optional state machine name(s) to drive the animation. */
  stateMachines?: string | string[];
  /** Optional artboard name. */
  artboard?: string;
  fit?: Fit;
  alignment?: Alignment;
  className?: string;
  /** Accessible label for the animation canvas. */
  ariaLabel?: string;
  /**
   * Shown instead of the animation when the user prefers reduced motion, or when the
   * .riv asset fails to load. Keeps the screen meaningful offline and for accessibility.
   */
  fallback?: ReactNode;
  /** When true, freeze the animation (controlled pause). */
  paused?: boolean;
}

/**
 * Reusable wrapper around Rive's web runtime. Loads the WASM from the self-hosted
 * /rive.wasm (configured in main.tsx) so it works offline. Respects prefers-reduced-motion
 * and degrades to `fallback` on load error.
 */
export const RiveAnimation = ({
  src,
  stateMachines,
  artboard,
  fit = Fit.Contain,
  alignment = Alignment.Center,
  className,
  ariaLabel = 'Animation',
  fallback = null,
  paused = false,
}: RiveAnimationProps) => {
  const reducedMotion = useReducedMotion();
  const [loadError, setLoadError] = useState(false);

  const { rive, RiveComponent } = useRive({
    src,
    stateMachines,
    artboard,
    // Don't autoplay when the user prefers reduced motion or starts paused.
    autoplay: !reducedMotion && !paused,
    layout: new Layout({ fit, alignment }),
  });

  // Surface load failures (e.g. missing/corrupt .riv) so we can show the fallback.
  useEffect(() => {
    if (!rive) return;
    const onLoadError = () => setLoadError(true);
    rive.on(EventType.LoadError, onLoadError);
    return () => rive.off(EventType.LoadError, onLoadError);
  }, [rive]);

  // Pause/resume when reduced-motion preference or the controlled `paused` prop changes.
  useEffect(() => {
    if (!rive) return;
    if (reducedMotion || paused) rive.pause();
    else rive.play();
  }, [rive, reducedMotion, paused]);

  if (reducedMotion || loadError) {
    return <div className={className}>{fallback}</div>;
  }

  return <RiveComponent className={cn(className)} aria-label={ariaLabel} role="img" />;
};
