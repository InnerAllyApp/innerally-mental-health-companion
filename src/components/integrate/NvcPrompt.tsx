import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useSession } from '@/contexts/SessionContext';
import { track } from '@/lib/analytics/track';

interface NvcPromptProps {
  onComplete: () => void;
  rating: number;
}

type NvcRecord = {
  savedAt: string;
  sessionId: string | null;
  pathwayType: string | null;
  outcomeRating: number;
  selectedFeelings: string[];
  selectedNeeds: string[];
  observation: string;
  feeling: string;
  need: string;
  request: string;
  negotiation: string;
};

const LS_KEY = 'innerally_nvc_records_v1';

export const NvcPrompt = ({ onComplete, rating }: NvcPromptProps) => {
  const { session } = useSession();

  const { selectedFeelings, selectedNeeds } = useMemo(() => {
    const feelings = session.engageChoices
      .filter(c => c.prompt === 'feeling')
      .map(c => c.choice);

    const needs = session.engageChoices
      .filter(c => c.prompt === 'need')
      .map(c => c.choice);

    // De-dupe while preserving order
    return {
      selectedFeelings: Array.from(new Set(feelings)),
      selectedNeeds: Array.from(new Set(needs)),
    };
  }, [session.engageChoices]);

  const [observation, setObservation] = useState('');
  const [feeling, setFeeling] = useState(selectedFeelings[0] ?? '');
  const [need, setNeed] = useState(selectedNeeds.join(', ') ?? '');
  const [request, setRequest] = useState('');
  const [negotiation, setNegotiation] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    track('nvc_started', { outcome_rating: rating });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Keep defaults in sync with Engage references, without overwriting user typing.
    if (!feeling && selectedFeelings.length > 0) setFeeling(selectedFeelings[0]);
    if (!need && selectedNeeds.length > 0) setNeed(selectedNeeds.join(', '));
  }, [selectedFeelings, selectedNeeds, feeling, need]);

  const saveToNotes = () => {
    const record: NvcRecord = {
      savedAt: new Date().toISOString(),
      sessionId: session.sessionId,
      pathwayType: session.pathwayType ?? null,
      outcomeRating: rating,
      selectedFeelings,
      selectedNeeds,
      observation,
      feeling,
      need,
      request,
      negotiation,
    };

    try {
      const existingRaw = localStorage.getItem(LS_KEY);
      const existing: NvcRecord[] = existingRaw ? JSON.parse(existingRaw) : [];
      existing.push(record);
      localStorage.setItem(LS_KEY, JSON.stringify(existing));
    } catch (e) {
      // If localStorage fails, we still let the user continue.
      console.error('Failed to save NVC notes:', e);
    }

    // Counts only — raw feeling/need strings are sensitive health data
    track('nvc_saved', {
      outcome_rating: rating,
      selected_feelings_count: selectedFeelings.length,
      selected_needs_count: selectedNeeds.length,
    });

    setSaved(true);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center px-6 bg-background overflow-y-auto">
      <div className="text-center max-w-2xl w-full py-10">
        <h2 className="text-2xl font-semibold text-foreground mb-2">Integrate with NVC</h2>
        <p className="text-sm text-muted-foreground mb-8">
          Use what you selected during Engage as a reference, then express what’s happening now.
        </p>

        {(selectedFeelings.length > 0 || selectedNeeds.length > 0) && (
          <div className="bg-muted/30 rounded-xl p-4 text-left mb-6">
            <div className="text-sm font-medium text-foreground mb-3">Your Engage references</div>
            {selectedFeelings.length > 0 && (
              <div className="mb-3">
                <div className="text-xs text-muted-foreground mb-2">Feelings you picked</div>
                <div className="flex flex-wrap gap-2">
                  {selectedFeelings.map(f => (
                    <span key={f} className="text-xs px-2 py-1 rounded-full bg-card border border-border/50">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {selectedNeeds.length > 0 && (
              <div>
                <div className="text-xs text-muted-foreground mb-2">Needs you picked</div>
                <div className="flex flex-wrap gap-2">
                  {selectedNeeds.map(n => (
                    <span key={n} className="text-xs px-2 py-1 rounded-full bg-card border border-border/50">
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="text-left space-y-5">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Observation: What happened, without interpretation.
            </label>
            <Textarea
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              placeholder="What happened? (facts only)"
              className="min-h-[90px]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Feeling: What you felt in your body.</label>
            <Textarea
              value={feeling}
              onChange={(e) => setFeeling(e.target.value)}
              placeholder="e.g., tense, tight chest, unsettled, heavy..."
              className="min-h-[80px]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Need: What value/need was touched.</label>
            <Textarea
              value={need}
              onChange={(e) => setNeed(e.target.value)}
              placeholder="e.g., safety, rest, reassurance, connection..."
              className="min-h-[80px]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Request: What specific change or ritual would help.</label>
            <Textarea
              value={request}
              onChange={(e) => setRequest(e.target.value)}
              placeholder="What would you like to happen next?"
              className="min-h-[90px]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Negotiation: What can each of you realistically offer?
            </label>
            <Textarea
              value={negotiation}
              onChange={(e) => setNegotiation(e.target.value)}
              placeholder="What’s realistic to offer on both sides?"
              className="min-h-[90px]"
            />
          </div>
        </div>

        <div className="mt-8 space-y-3">
          {!saved ? (
            <>
              <div className="text-sm text-muted-foreground">
                Save this for your notes (writing). Voice-integrated recording can be added later.
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={onComplete}>
                  Done (don’t save)
                </Button>
                <Button className="flex-1" onClick={saveToNotes} disabled={observation.trim().length === 0 && request.trim().length === 0}>
                  Save to notes
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="text-sm text-foreground font-medium">Saved. Pattern recognition tracking will be available later.</div>
              <Button className="w-full" onClick={onComplete}>
                Continue
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

