import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@/contexts/SessionContext';
import { Button } from '@/components/ui/button';

interface SuccessPathProps {
  rating: number;
}

const words = [
  'Calm', 'Peaceful', 'Relieved', 'Grounded', 'Centered',
  'Clear', 'Lighter', 'Steady', 'Present', 'Confident'
];

export const SuccessPath = ({ rating }: SuccessPathProps) => {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [showReinforcement, setShowReinforcement] = useState(false);
  const navigate = useNavigate();
  const { session, completeSession, logEvent, resetSession } = useSession();

  const handleWordSelect = async (word: string) => {
    setSelectedWord(word);
    await completeSession(rating, word);
    await logEvent('integrate_word_selected', { outcome_word: word });
    const durationSeconds = session.startedAt
      ? Math.round((Date.now() - session.startedAt) / 1000)
      : undefined;
    await logEvent('session_completed', {
      outcome_rating: rating,
      outcome_word: word,
      pathway_type: session.pathwayType,
      duration_seconds: durationSeconds,
    });
    setTimeout(() => setShowReinforcement(true), 500);
  };

  const handleFinish = () => {
    resetSession();
    navigate('/');
  };

  if (showReinforcement) {
    return (
      <div className="fixed inset-0 flex items-center justify-center px-6 bg-background">
        <div className="text-center max-w-md">
          <p className="text-2xl font-light text-foreground mb-2">
            You created <span className="font-semibold text-primary">{selectedWord}</span>.
          </p>
          <p className="text-muted-foreground mb-8">
            Notice how that feels in your body.
          </p>
          <Button onClick={handleFinish} size="lg">
            Session Complete
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center px-6 bg-background">
      <div className="text-center max-w-md w-full">
        <h2 className="text-xl font-semibold text-foreground mb-2">
          Choose one word that describes how you feel:
        </h2>

        <div className="grid grid-cols-2 gap-3 mt-6">
          {words.map(word => (
            <button
              key={word}
              onClick={() => handleWordSelect(word)}
              className="py-3 px-4 rounded-xl bg-card border border-border/50 text-foreground font-medium hover:border-primary/30 hover:bg-primary/5 active:scale-95 transition-all min-h-[44px]"
            >
              {word}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
