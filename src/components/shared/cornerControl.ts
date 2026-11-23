import { cn } from '@/lib/utils';

/**
 * Shared styling for the corner controls on session screens (Step away, top-left;
 * Pause/Continue, top-right). Every corner control has a tap target of at least 44px and
 * higher contrast than the old low-key styling, so it's easy to find in any arousal state.
 * The safe zones for these controls are listed in docs/rive-asset-contract.md.
 *
 * - `onDark`: Anchor and Engage, which use fixed dark backgrounds
 * - `onTheme`: Integrate screens, which use theme tokens (light or dark mode)
 */
export type CornerControlTone = 'onDark' | 'onTheme';

export const cornerControlClass = (tone: CornerControlTone, className?: string) =>
  cn(
    'inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full px-4',
    'text-sm font-medium transition-colors',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    tone === 'onDark'
      ? 'border border-white/25 bg-white/15 text-white/90 hover:bg-white/25 focus-visible:ring-white/70 focus-visible:ring-offset-black/40'
      : 'border border-border bg-background/85 text-foreground hover:bg-muted focus-visible:ring-ring focus-visible:ring-offset-background',
    className,
  );
