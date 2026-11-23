import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@/contexts/SessionContext';
import { CORNER_TOP, cornerControlClass, type CornerControlTone } from '@/components/shared/cornerControl';

interface StepAwayProps {
  /** Corner-control styling for the screen's background. */
  tone: CornerControlTone;
  /**
   * Called when the panel opens or closes, so the host screen can freeze everything
   * (animation, audio, pacing timer, auto-advance) while the panel is up.
   */
  onOpenChange?: (open: boolean) => void;
}

/**
 * The always-visible exit for session screens (safety invariant 1), plus the calm landing it
 * leads to: a full-screen panel over the current screen with the 988 line and two equal doors.
 * The panel never drops the user on the home screen; going home is an optional link after they
 * choose to end. Copy and routing approved by S.N. on 2026-11-20 (label A, routing 1).
 */
export const StepAway = ({ tone, onOpenChange }: StepAwayProps) => {
  const [open, setOpen] = useState(false);
  const [ended, setEnded] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const { abandonSession, resetSession } = useSession();

  const setPanelOpen = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  // Move focus into the panel when it opens, and to the new heading after ending.
  useEffect(() => {
    if (open) headingRef.current?.focus();
  }, [open, ended]);

  const handleGoBack = () => {
    setPanelOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  // Escape is the same as "Go back to where I was". After ending, there's nothing to go back to.
  useEffect(() => {
    if (!open || ended) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleGoBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, ended]);

  const handleEnd = async () => {
    setEnded(true);
    await abandonSession('take_break');
  };

  const handleHome = () => {
    resetSession();
    navigate('/');
  };

  const doorClass =
    'w-full min-h-[48px] rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground ' +
    'transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setPanelOpen(true)}
        className={cornerControlClass(tone, `fixed left-6 z-[55] ${CORNER_TOP}`)}
      >
        Step away
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="step-away-heading"
          // Top padding grows with the offline banner so the panel's content stays below it.
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-background px-6 pb-10 pt-[calc(2.5rem+var(--offline-banner-h,0px))]"
        >
          <div className="w-full max-w-sm space-y-8 text-center">
            <h2
              id="step-away-heading"
              ref={headingRef}
              tabIndex={-1}
              className="text-xl font-light leading-relaxed text-foreground focus:outline-none"
            >
              {ended
                ? "You've ended for now. You can close the app whenever you're ready."
                : "You can stop here. That's okay."}
            </h2>

            {/* Crisis line: same wording S.N. approved for OfflineNotice on 2026-07-18. */}
            <p className="text-sm leading-relaxed text-muted-foreground">
              Need urgent support now? Call or text{' '}
              <a href="tel:988" className="font-semibold text-foreground underline">
                988
              </a>{' '}
              (Suicide &amp; Crisis Lifeline), or call{' '}
              <a href="tel:911" className="font-semibold text-foreground underline">
                911
              </a>{' '}
              for emergencies.
            </p>

            {ended ? (
              <button
                type="button"
                onClick={handleHome}
                className="min-h-[44px] px-4 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Back to home
              </button>
            ) : (
              // Two equal doors: same styling, no default or highlighted option.
              <div className="space-y-3">
                <button type="button" onClick={handleGoBack} className={doorClass}>
                  Go back to where I was
                </button>
                <button type="button" onClick={handleEnd} className={doorClass}>
                  End here for now
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
