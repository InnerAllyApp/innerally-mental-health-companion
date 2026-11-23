import { useState, useEffect } from 'react';
import { pathwayConfigs, PathwayType } from '@/lib/pathwayAlgorithm';
import { StepAway } from '@/components/shared/StepAway';

interface IdentityMessageProps {
  pathwayType: PathwayType;
  onComplete: () => void;
}

export const IdentityMessage = ({ pathwayType, onComplete }: IdentityMessageProps) => {
  const config = pathwayConfigs[pathwayType];
  const [opacity, setOpacity] = useState(0);
  const [stepAwayOpen, setStepAwayOpen] = useState(false);

  // Fade in
  useEffect(() => {
    requestAnimationFrame(() => setOpacity(1));
  }, []);

  // Auto-advance after 10 seconds. Nothing advances while the step-away panel is open; going
  // back restarts the full 10 seconds so the message isn't cut short.
  useEffect(() => {
    if (stepAwayOpen) return;
    const timer = setTimeout(onComplete, 10000);
    return () => clearTimeout(timer);
  }, [onComplete, stepAwayOpen]);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center px-6 transition-opacity duration-1000"
      style={{ opacity, background: `linear-gradient(135deg, ${config.color}30, ${config.color}10)` }}
    >
      <StepAway tone="onTheme" onOpenChange={setStepAwayOpen} />
      <div className="text-center max-w-md">
        <span className="text-5xl mb-6 block">{config.icon}</span>
        <p className="text-lg text-foreground leading-relaxed font-light">
          {config.integrateMessage}
        </p>
      </div>
    </div>
  );
};
