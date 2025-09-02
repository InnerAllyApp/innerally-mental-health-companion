import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

interface BeginJourneyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete: () => void;
  shouldAskIntention?: boolean;
  onIntentionSaved?: (content: string) => Promise<void>;
}

interface MoodOption {
  emoji: string;
  label: string;
  value: string;
}

const moodOptions: MoodOption[] = [
  { emoji: '😊', label: 'Great', value: 'great' },
  { emoji: '😌', label: 'Calm', value: 'calm' },
  { emoji: '😐', label: 'Neutral', value: 'neutral' },
  { emoji: '😔', label: 'Low', value: 'low' },
  { emoji: '😰', label: 'Anxious', value: 'anxious' },
  { emoji: '😡', label: 'Frustrated', value: 'frustrated' },
];

export const BeginJourneyDialog = ({ open, onOpenChange, onComplete, shouldAskIntention = true, onIntentionSaved }: BeginJourneyDialogProps) => {
  const [step, setStep] = useState<'welcome' | 'intention' | 'mood'>('welcome');
  const [intention, setIntention] = useState('');
  const [selectedMood, setSelectedMood] = useState('');

  const handleNext = async () => {
    if (step === 'welcome') {
      setStep(shouldAskIntention ? 'intention' : 'mood');
    } else if (step === 'intention') {
      if (onIntentionSaved && intention.trim()) {
        await onIntentionSaved(intention.trim());
      }
      setStep('mood');
    } else {
      // Complete the journey
      console.log('Journey completed', { intention, mood: selectedMood });
      onComplete();
      onOpenChange(false);
      // Reset for next time
      setStep('welcome');
      setIntention('');
      setSelectedMood('');
    }
  };

  const canProceed = () => {
    if (step === 'intention') return intention.trim().length > 0;
    if (step === 'mood') return selectedMood.length > 0;
    return true;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">
            {step === 'welcome' && 'Begin Your Journey'}
            {step === 'intention' && 'Set Your Intention'}
            {step === 'mood' && 'How are you feeling right now?'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {step === 'welcome' && (
            <div className="text-center space-y-4">
              <div className="text-4xl">✨</div>
              <p className="text-muted-foreground">
                Welcome to your personal transformation journey. Let's start by setting an intention and checking in with your current emotional state.
              </p>
            </div>
          )}

          {step === 'intention' && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-3xl mb-2">🎯</div>
                <p className="text-sm text-muted-foreground">
                  What would you like to focus on today?
                </p>
              </div>
              <Textarea
                value={intention}
                onChange={(e) => setIntention(e.target.value)}
                placeholder="I want to focus on being more confident in my decisions..."
                className="min-h-[100px]"
              />
            </div>
          )}

          {step === 'mood' && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-3xl mb-2">🌸</div>
                <p className="text-sm text-muted-foreground">
                  Select how you're feeling right now
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {moodOptions.map((mood) => (
                  <Button
                    key={mood.value}
                    onClick={() => setSelectedMood(mood.value)}
                    variant={selectedMood === mood.value ? "default" : "outline"}
                    className="h-auto p-3 flex flex-col gap-1"
                  >
                    <span className="text-lg">{mood.emoji}</span>
                    <span className="text-xs">{mood.label}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2">
            {step !== 'welcome' && (
              <Button
                variant="outline"
                onClick={() => {
                  if (step === 'mood') setStep(shouldAskIntention ? 'intention' : 'welcome');
                  else if (step === 'intention') setStep('welcome');
                }}
                className="flex-1"
              >
                Back
              </Button>
            )}
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex-1"
            >
              {step === 'mood' ? 'Complete' : 'Next'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};