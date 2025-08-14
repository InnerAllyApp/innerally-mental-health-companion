import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BinauralAudio } from './BinaualAudio';

interface MoodOption {
  emoji: string;
  label: string;
  value: string;
}

const moodOptions: MoodOption[] = [
  { emoji: '✨', label: 'Radiant', value: 'radiant' },
  { emoji: '😊', label: 'Peaceful', value: 'peaceful' },
  { emoji: '🌱', label: 'Growing', value: 'growing' },
  { emoji: '🤗', label: 'Grateful', value: 'grateful' },
  { emoji: '😌', label: 'Centered', value: 'centered' },
  { emoji: '💙', label: 'Healing', value: 'healing' },
  { emoji: '🌙', label: 'Gentle', value: 'gentle' },
  { emoji: '💭', label: 'Reflective', value: 'reflective' },
];

export const MoodCheckIn = () => {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = () => {
    if (selectedMood) {
      setIsSubmitted(true);
      // Here you would typically save to your data store
    }
  };

  if (isSubmitted) {
    return (
      <Card className="p-6 bg-gradient-to-br from-success/5 to-success/10 border-success/30">
        <div className="text-center space-y-3">
          <div className="text-2xl">🙏</div>
          <h3 className="font-semibold text-success-foreground">Thank you for checking in</h3>
          <p className="text-sm text-success-foreground/80">
            Your awareness is the first step in your healing journey
          </p>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setIsSubmitted(false)}
            className="border-success/50 text-success hover:bg-success/10"
          >
            Check in again
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-card border-border/50 shadow-[var(--shadow-gentle)]">
      <div className="space-y-4">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground mb-2">
            How are you feeling right now?
          </h3>
          <p className="text-sm text-muted-foreground">
            Take a moment to connect with yourself
          </p>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {moodOptions.map((mood) => (
            <button
              key={mood.value}
              onClick={() => setSelectedMood(mood.value)}
              className={`p-3 rounded-lg border transition-[var(--transition-healing)] text-center hover:scale-105 ${
                selectedMood === mood.value
                  ? 'bg-primary/10 border-primary text-primary'
                  : 'bg-muted/30 border-border hover:bg-muted/50'
              }`}
            >
              <div className="text-xl mb-1">{mood.emoji}</div>
              <div className="text-xs font-medium">{mood.label}</div>
            </button>
          ))}
        </div>

        {selectedMood && (
          <>
            <Button 
              onClick={handleSubmit}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Record My Mood
            </Button>
            <BinauralAudio selectedMood={selectedMood} isVisible={true} />
          </>
        )}
      </div>
    </Card>
  );
};