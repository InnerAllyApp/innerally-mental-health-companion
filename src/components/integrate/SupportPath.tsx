import { useNavigate } from 'react-router-dom';
import { useSession } from '@/contexts/SessionContext';
import { trackCrisis } from '@/lib/analytics/crisis';
import { Button } from '@/components/ui/button';

interface SupportPathProps {
  rating: number;
}

export const SupportPath = ({ rating }: SupportPathProps) => {
  const navigate = useNavigate();
  const { abandonSession, completeSession, logEvent, resetSession } = useSession();

  const handleTryDifferent = async () => {
    await abandonSession('try_different');
    await logEvent('pathway_abandoned', { reason: 'try_different', outcome_rating: rating });
    resetSession();
    navigate('/select-body');
  };

  const handleTakeBreak = async () => {
    await completeSession(rating);
    await logEvent('pathway_abandoned', { reason: 'take_break', outcome_rating: rating });
    resetSession();
    navigate('/');
  };

  // Crisis handlers are intentionally separate — trackCrisis writes to crisis_events
  // with no user identity attached (see src/lib/analytics/crisis.ts).
  const handleCall988 = () => { void trackCrisis('988'); };
  const handleCrisisText = () => { void trackCrisis('crisis_text_line'); };

  return (
    <div className="fixed inset-0 flex items-center justify-center px-6 bg-background overflow-y-auto">
      <div className="text-center max-w-md w-full py-8">
        <p className="text-lg text-foreground mb-2 font-medium">
          It sounds like you're still struggling.
        </p>
        <p className="text-sm text-muted-foreground mb-8">
          That's okay — some moments need more support.
        </p>

        <div className="space-y-3">
          {/* Try different pathway */}
          <button
            onClick={handleTryDifferent}
            className="w-full p-4 rounded-xl bg-card border border-border/50 hover:border-primary/30 transition-all text-left"
          >
            <div className="flex items-start gap-3">
              <span className="text-xl">🔄</span>
              <div>
                <h4 className="font-medium text-foreground text-sm">Try a different pathway</h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Maybe a different approach would work better right now
                </p>
              </div>
            </div>
          </button>

          {/* Take a break */}
          <button
            onClick={handleTakeBreak}
            className="w-full p-4 rounded-xl bg-card border border-border/50 hover:border-primary/30 transition-all text-left"
          >
            <div className="flex items-start gap-3">
              <span className="text-xl">⏰</span>
              <div>
                <h4 className="font-medium text-foreground text-sm">Take a break, try later</h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Sometimes rest is what's needed most
                </p>
              </div>
            </div>
          </button>

          {/* Talk to someone */}
          <div className="w-full p-4 rounded-xl bg-card border-2 border-destructive/30 text-left space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-xl">💬</span>
              <div>
                <h4 className="font-medium text-foreground text-sm">I need to talk to someone</h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  You deserve support right now
                </p>
              </div>
            </div>

            <a
              href="tel:988"
              onClick={handleCall988}
              className="block w-full py-3 px-4 bg-destructive text-destructive-foreground rounded-lg text-center font-semibold text-sm hover:bg-destructive/90 transition-colors"
            >
              📞 Call 988
            </a>
            <p className="text-xs text-muted-foreground text-center">
              988 is available 24/7 for anyone in emotional distress or crisis
            </p>

            <div className="pt-2 border-t border-border/50 space-y-2">
              <a
                href="sms:741741?body=HELLO"
                onClick={handleCrisisText}
                className="block text-sm text-primary hover:underline text-center"
              >
                💬 Text "HELLO" to 741741 (Crisis Text Line)
              </a>
            </div>
          </div>

          {/* Go back */}
          <Button variant="ghost" onClick={handleTakeBreak} className="w-full text-muted-foreground">
            I'm okay, go back
          </Button>
        </div>
      </div>
    </div>
  );
};
