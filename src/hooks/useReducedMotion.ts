import { useEffect, useState } from 'react';

/**
 * Tracks the user's `prefers-reduced-motion` setting and updates if it changes.
 * Used to suppress animations (e.g. Rive) for users who request reduced motion —
 * important in a mental-health context where motion can be activating.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}
