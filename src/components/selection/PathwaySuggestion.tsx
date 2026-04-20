import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@/contexts/SessionContext';
import { selectPathway, pathwayConfigs, bodyLocationLabels, PathwayType } from '@/lib/pathwayAlgorithm';
import { Button } from '@/components/ui/button';

export const PathwaySuggestion = () => {
  const navigate = useNavigate();
  const { session, startSession, logEvent } = useSession();
  const [showAll, setShowAll] = useState(false);
  const [starting, setStarting] = useState(false);
  const [showSootheOverview, setShowSootheOverview] = useState(false);
  const [pendingPathway, setPendingPathway] = useState<PathwayType | null>(null);

  const suggestedPathway = session.bodyLocation && session.energyLevel
    ? selectPathway(session.bodyLocation, session.energyLevel)
    : 'soothe';

  const config = pathwayConfigs[suggestedPathway];
  const totalMinutes = Math.round((config.anchorDuration + config.engageDuration) / 60) + 2;

  const bodyLabel = session.bodyLocation
    ? bodyLocationLabels[session.bodyLocation].label.toLowerCase()
    : 'your body';

  const handleStart = async (pathway: PathwayType) => {
    const cfg = pathwayConfigs[pathway];
    // For SOOTHE, show the requested overview popup before actually starting.
    if (pathway === 'soothe') {
      setPendingPathway(pathway);
      setShowSootheOverview(true);
      return;
    }

    setStarting(true);

    await logEvent('pathway_suggested', {
      pathway_type: pathway,
      body_location: session.bodyLocation,
      energy_level: session.energyLevel,
    });

    await startSession(pathway, cfg.anchorMethod, cfg.engageActivity);
    await logEvent('pathway_started', { pathway_type: pathway });

    navigate('/anchor');
  };

  const handleConfirmSootheStart = async () => {
    if (!pendingPathway) return;
    const pathway = pendingPathway;
    const cfg = pathwayConfigs[pathway];
    setStarting(true);
    setShowSootheOverview(false);
    setPendingPathway(null);

    await logEvent('pathway_suggested', {
      pathway_type: pathway,
      body_location: session.bodyLocation,
      energy_level: session.energyLevel,
    });

    await startSession(pathway, cfg.anchorMethod, cfg.engageActivity);
    await logEvent('pathway_started', { pathway_type: pathway });

    navigate('/anchor');
  };

  // Only SOOTHE is fully implemented for Phase 1
  const isImplemented = (p: PathwayType) => p === 'soothe';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      {/* Guided note */}
      <div className="bg-card border border-border/50 rounded-2xl p-5 mb-6 max-w-md w-full">
        <h3 className="font-medium text-foreground mb-2 text-sm">Before you begin</h3>
        <ul className="text-xs text-muted-foreground space-y-1.5">
          <li>🎧 Headphones recommended for the best experience</li>
          <li>🪑 Find a quiet, comfortable space</li>
          <li>⏱️ This will take about {totalMinutes} minutes</li>
          <li>🔥 You'll start with a calming visual anchor, then build a soundscape</li>
        </ul>
      </div>

      {/* Suggestion card */}
      <div className="bg-card border-2 rounded-2xl p-6 max-w-md w-full text-center shadow-sm" style={{ borderColor: config.color + '40' }}>
        <span className="text-4xl mb-3 block">{config.icon}</span>
        <h2 className="text-xl font-bold text-foreground mb-1">{config.name} Pathway</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Based on {bodyLabel} feeling {session.energyLevel?.replace('_', ' ')},
          this will help you {config.outcomeGoal}.
        </p>

        <div className="text-left bg-muted/30 rounded-xl p-4 mb-5 text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">{config.anchorLabel}</span>
            <span className="font-medium text-foreground">{Math.round(config.anchorDuration / 60)} min</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">{config.engageLabel}</span>
            <span className="font-medium text-foreground">{Math.round(config.engageDuration / 60)} min</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Integration reflection</span>
            <span className="font-medium text-foreground">2 min</span>
          </div>
          <hr className="border-border/50" />
          <div className="flex justify-between font-semibold">
            <span className="text-foreground">Total</span>
            <span className="text-foreground">~{totalMinutes} min</span>
          </div>
        </div>

        {config.warningMessage && (
          <p className="text-xs text-amber-600 bg-amber-50 rounded-lg p-3 mb-4">
            ⚠️ {config.warningMessage}
          </p>
        )}

        <Button
          onClick={() => handleStart(suggestedPathway)}
          disabled={starting || !isImplemented(suggestedPathway)}
          className="w-full mb-3"
          size="lg"
        >
          {starting ? 'Starting...' : `Start ${config.name}`}
        </Button>

        {!isImplemented(suggestedPathway) && (
          <p className="text-xs text-muted-foreground mb-3">
            This pathway is coming soon. Try SOOTHE for now.
          </p>
        )}

        <button
          onClick={() => setShowAll(!showAll)}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          {showAll ? 'Hide other pathways' : 'Choose different pathway'}
        </button>
      </div>

      {/* All pathways */}
      {showAll && (
        <div className="mt-4 w-full max-w-md space-y-2">
          {(Object.entries(pathwayConfigs) as [PathwayType, typeof config][])
            .filter(([key]) => key !== suggestedPathway)
            .map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => isImplemented(key) && handleStart(key)}
                disabled={!isImplemented(key)}
                className="w-full flex items-center gap-3 p-4 rounded-xl bg-card border border-border/50 hover:border-primary/20 transition-all disabled:opacity-50 text-left"
              >
                <span className="text-2xl">{cfg.icon}</span>
                <div className="flex-1">
                  <span className="font-medium text-foreground text-sm">{cfg.name}</span>
                  <p className="text-xs text-muted-foreground">{cfg.outcomeGoal}</p>
                </div>
                {!isImplemented(key) && (
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">Soon</span>
                )}
              </button>
            ))}
        </div>
      )}

      {/* SOOTHE overview popup (requested) */}
      {showSootheOverview && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6">
          <div className="bg-card rounded-2xl p-6 max-w-md w-full shadow-xl border border-border/50">
            <h3 className="text-lg font-semibold text-foreground mb-2">Before you begin SOOTHE</h3>
            <p className="text-sm text-muted-foreground mb-4">
              During your journey, you will be asked to go through 3 exercises to help you regulate back to calm state:
            </p>
            <ol className="text-sm text-foreground/90 list-decimal list-inside space-y-1 mb-6">
              <li>Anchor: observing glimering lights of fire</li>
              <li>Engage: build out an environment simulation through layered soundscape</li>
              <li>Integrate: Express situation in a factual way as much as possible with the feelings</li>
            </ol>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setShowSootheOverview(false);
                  setPendingPathway(null);
                }}
              >
                Not yet
              </Button>
              <Button
                className="flex-1"
                onClick={handleConfirmSootheStart}
                disabled={starting}
              >
                {starting ? 'Starting...' : 'Start SOOTHE'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => navigate('/select-energy')}
        className="mt-6 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        ← Back
      </button>
    </div>
  );
};
