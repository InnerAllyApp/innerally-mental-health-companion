import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PauseToggleProps {
  paused: boolean;
  onToggle: () => void;
  className?: string;
}

/**
 * Subtle pause/resume control for the session screens. Pauses the whole experience
 * (animation + audio + countdown) — the parent owns that state. Styled to match the calm,
 * low-contrast session UI rather than draw attention.
 */
export const PauseToggle = ({ paused, onToggle, className }: PauseToggleProps) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={paused ? 'Resume' : 'Pause'}
    aria-pressed={paused}
    className={cn(
      'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium',
      'text-white/50 hover:text-white/80 bg-white/5 hover:bg-white/10 transition-colors',
      className,
    )}
  >
    {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
    {paused ? 'Resume' : 'Pause'}
  </button>
);
