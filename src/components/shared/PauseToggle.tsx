import { Pause, Play } from 'lucide-react';
import { cornerControlClass } from '@/components/shared/cornerControl';

interface PauseToggleProps {
  paused: boolean;
  onToggle: () => void;
  className?: string;
}

/**
 * Pause/continue control for the session screens. Pauses the whole experience (animation,
 * audio fade, pacing timer); the parent owns that state. Labels "Pause" / "Continue" were
 * approved by S.N. on 2026-11-20.
 *
 * The visible label changes with the state, so it is the accessible name on its own.
 * aria-pressed is deliberately not used: combined with a changing label it makes screen
 * readers announce contradictions like "Continue, pressed".
 */
export const PauseToggle = ({ paused, onToggle, className }: PauseToggleProps) => (
  <button type="button" onClick={onToggle} className={cornerControlClass('onDark', className)}>
    {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
    {paused ? 'Continue' : 'Pause'}
  </button>
);
