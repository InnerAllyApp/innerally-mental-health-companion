import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@/contexts/SessionContext';
import { EnergyLevel, energyLevelOptions } from '@/lib/pathwayAlgorithm';
import { track } from '@/lib/analytics/track';

export const EnergyLevelSelector = () => {
  const navigate = useNavigate();
  const { setEnergyLevel, logEvent } = useSession();

  useEffect(() => {
    track('saw_energy_selector', {});
  }, []);

  const handleSelect = (level: EnergyLevel) => {
    setEnergyLevel(level);
    logEvent('energy_level_selected', { energy_level: level, method: 'tap' });
    navigate('/suggestion');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <h2 className="text-2xl font-semibold text-foreground mb-2 text-center">
        What's your energy like?
      </h2>
      <p className="text-sm text-muted-foreground mb-8 text-center max-w-md">
        Choose what best describes your current state
      </p>

      <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
        {energyLevelOptions.map(option => (
          <button
            key={option.value}
            onClick={() => handleSelect(option.value)}
            className="flex flex-col items-center gap-2 p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/30 hover:bg-primary/5 active:bg-primary/10 transition-all min-h-[120px] shadow-sm"
          >
            <span className="text-3xl">{option.icon}</span>
            <span className="font-semibold text-foreground text-sm">{option.label}</span>
            <span className="text-xs text-muted-foreground text-center leading-tight">{option.description}</span>
          </button>
        ))}
      </div>

      <button
        onClick={() => navigate('/select-body')}
        className="mt-8 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        ← Back to body selection
      </button>
    </div>
  );
};
