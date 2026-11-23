import { cn } from '@/lib/utils';

/** Approved by S.N. on 2026-11-20 (PauseToggle safety audit, condition 5). */
const PAUSED_LINE = 'Paused. Continue whenever it feels right.';

/**
 * Calm, centered line shown while a session screen is paused, so a frozen screen still has
 * something orienting on it. It's announced politely to screen readers.
 */
export const PausedNotice = ({ className }: { className?: string }) => (
  <div
    role="status"
    aria-live="polite"
    className={cn('pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6', className)}
  >
    <p className="max-w-xs text-center text-lg font-light tracking-wide text-white/85">{PAUSED_LINE}</p>
  </div>
);
