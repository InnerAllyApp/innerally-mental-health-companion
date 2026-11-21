import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@/contexts/SessionContext';
import { BodyLocation, bodyLocationLabels } from '@/lib/pathwayAlgorithm';
import { track } from '@/lib/analytics/track';

const bodyRegions: { key: BodyLocation; emoji: string }[] = [
  { key: 'head', emoji: '🧠' },
  { key: 'chest', emoji: '💗' },
  { key: 'stomach', emoji: '🫄' },
  { key: 'arms_hands', emoji: '🤲' },
  { key: 'legs_feet', emoji: '🦶' },
  { key: 'everywhere', emoji: '🌀' },
  { key: 'nowhere_numb', emoji: '🫥' },
];

export const BodyLocationSelector = () => {
  const navigate = useNavigate();
  const { setBodyLocation, logEvent } = useSession();

  useEffect(() => {
    track('saw_body_selector', {});
  }, []);

  const handleSelect = (location: BodyLocation) => {
    setBodyLocation(location);
    logEvent('body_location_selected', { body_location: location, method: 'tap' });
    navigate('/select-energy');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <h2 className="text-2xl font-semibold text-foreground mb-2 text-center">
        Where do you feel it in your body?
      </h2>
      <p className="text-sm text-muted-foreground mb-8 text-center max-w-md">
        Tap the area where you notice the strongest sensation right now
      </p>

      {/* Body outline with tappable regions */}
      <div className="relative w-full max-w-xs mx-auto mb-8">
        {/* SVG body outline */}
        <svg viewBox="0 0 200 400" className="w-full h-auto" style={{ maxHeight: '50vh' }}>
          {/* Head */}
          <g onClick={() => handleSelect('head')} className="cursor-pointer group">
            <ellipse cx="100" cy="40" rx="28" ry="32" 
              className="fill-muted/30 stroke-muted-foreground/40 stroke-[1.5] group-hover:fill-primary/20 group-active:fill-primary/40 transition-all" />
            <text x="100" y="45" textAnchor="middle" className="text-[10px] fill-foreground font-medium pointer-events-none">Head</text>
          </g>
          {/* Neck */}
          <line x1="100" y1="72" x2="100" y2="85" className="stroke-muted-foreground/30 stroke-[1.5]" />
          {/* Chest */}
          <g onClick={() => handleSelect('chest')} className="cursor-pointer group">
            <rect x="60" y="85" width="80" height="55" rx="12"
              className="fill-muted/30 stroke-muted-foreground/40 stroke-[1.5] group-hover:fill-primary/20 group-active:fill-primary/40 transition-all" />
            <text x="100" y="117" textAnchor="middle" className="text-[10px] fill-foreground font-medium pointer-events-none">Chest</text>
          </g>
          {/* Stomach */}
          <g onClick={() => handleSelect('stomach')} className="cursor-pointer group">
            <rect x="65" y="145" width="70" height="50" rx="10"
              className="fill-muted/30 stroke-muted-foreground/40 stroke-[1.5] group-hover:fill-primary/20 group-active:fill-primary/40 transition-all" />
            <text x="100" y="175" textAnchor="middle" className="text-[10px] fill-foreground font-medium pointer-events-none">Stomach</text>
          </g>
          {/* Left Arm */}
          <g onClick={() => handleSelect('arms_hands')} className="cursor-pointer group">
            <rect x="20" y="90" width="35" height="90" rx="10"
              className="fill-muted/30 stroke-muted-foreground/40 stroke-[1.5] group-hover:fill-primary/20 group-active:fill-primary/40 transition-all" />
            <text x="37" y="140" textAnchor="middle" className="text-[8px] fill-foreground font-medium pointer-events-none">Arms</text>
          </g>
          {/* Right Arm */}
          <g onClick={() => handleSelect('arms_hands')} className="cursor-pointer group">
            <rect x="145" y="90" width="35" height="90" rx="10"
              className="fill-muted/30 stroke-muted-foreground/40 stroke-[1.5] group-hover:fill-primary/20 group-active:fill-primary/40 transition-all" />
            <text x="162" y="140" textAnchor="middle" className="text-[8px] fill-foreground font-medium pointer-events-none">Arms</text>
          </g>
          {/* Left Leg */}
          <g onClick={() => handleSelect('legs_feet')} className="cursor-pointer group">
            <rect x="60" y="200" width="35" height="120" rx="10"
              className="fill-muted/30 stroke-muted-foreground/40 stroke-[1.5] group-hover:fill-primary/20 group-active:fill-primary/40 transition-all" />
            <text x="77" y="265" textAnchor="middle" className="text-[8px] fill-foreground font-medium pointer-events-none">Legs</text>
          </g>
          {/* Right Leg */}
          <g onClick={() => handleSelect('legs_feet')} className="cursor-pointer group">
            <rect x="105" y="200" width="35" height="120" rx="10"
              className="fill-muted/30 stroke-muted-foreground/40 stroke-[1.5] group-hover:fill-primary/20 group-active:fill-primary/40 transition-all" />
            <text x="122" y="265" textAnchor="middle" className="text-[8px] fill-foreground font-medium pointer-events-none">Legs</text>
          </g>
          {/* Feet */}
          <g onClick={() => handleSelect('legs_feet')} className="cursor-pointer group">
            <ellipse cx="77" cy="330" rx="18" ry="10"
              className="fill-muted/30 stroke-muted-foreground/40 stroke-[1.5] group-hover:fill-primary/20 group-active:fill-primary/40 transition-all" />
            <ellipse cx="122" cy="330" rx="18" ry="10"
              className="fill-muted/30 stroke-muted-foreground/40 stroke-[1.5] group-hover:fill-primary/20 group-active:fill-primary/40 transition-all" />
          </g>
        </svg>
      </div>

      {/* Everywhere / Nowhere options */}
      <div className="flex gap-3 w-full max-w-xs">
        <button
          onClick={() => handleSelect('everywhere')}
          className="flex-1 py-3 px-4 rounded-xl bg-muted/50 hover:bg-primary/10 active:bg-primary/20 border border-border/50 text-sm font-medium text-foreground transition-all min-h-[44px]"
        >
          🌀 Everywhere
        </button>
        <button
          onClick={() => handleSelect('nowhere_numb')}
          className="flex-1 py-3 px-4 rounded-xl bg-muted/50 hover:bg-primary/10 active:bg-primary/20 border border-border/50 text-sm font-medium text-foreground transition-all min-h-[44px]"
        >
          🫥 Nowhere / Numb
        </button>
      </div>
    </div>
  );
};
