import { useState, useEffect } from 'react';
import { pathwayConfigs, PathwayType } from '@/lib/pathwayAlgorithm';

interface IdentityMessageProps {
  pathwayType: PathwayType;
  onComplete: () => void;
}

export const IdentityMessage = ({ pathwayType, onComplete }: IdentityMessageProps) => {
  const config = pathwayConfigs[pathwayType];
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    // Fade in
    requestAnimationFrame(() => setOpacity(1));
    // Auto-advance after 10 seconds
    const timer = setTimeout(onComplete, 10000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center px-6 transition-opacity duration-1000"
      style={{ opacity, background: `linear-gradient(135deg, ${config.color}30, ${config.color}10)` }}
    >
      <div className="text-center max-w-md">
        <span className="text-5xl mb-6 block">{config.icon}</span>
        <p className="text-lg text-foreground leading-relaxed font-light">
          {config.integrateMessage}
        </p>
      </div>
    </div>
  );
};
