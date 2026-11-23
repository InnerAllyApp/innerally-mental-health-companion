import { useState } from 'react';
import { StepAway } from '@/components/shared/StepAway';

interface SelfAssessmentProps {
  onRate: (rating: number) => void;
}

const emojiScale = ['😞', '😔', '😕', '😐', '🙂', '😊', '😌', '😄', '🤩', '🌟'];

export const SelfAssessment = ({ onRate }: SelfAssessmentProps) => {
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (rating: number) => {
    setSelected(rating);
    // Brief delay for visual feedback
    setTimeout(() => onRate(rating), 300);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center px-6 bg-background">
      <StepAway tone="onTheme" />
      <div className="text-center max-w-md w-full">
        <h2 className="text-2xl font-semibold text-foreground mb-2">How do you feel now?</h2>
        <p className="text-sm text-muted-foreground mb-8">Tap a number to rate</p>

        <div className="grid grid-cols-5 gap-3 mb-4">
          {emojiScale.map((emoji, i) => {
            const rating = i + 1;
            const isSelected = selected === rating;
            return (
              <button
                key={rating}
                onClick={() => handleSelect(rating)}
                className={`flex flex-col items-center gap-1 py-3 rounded-xl transition-all min-h-[64px] ${
                  isSelected
                    ? 'bg-primary/20 ring-2 ring-primary scale-110'
                    : 'bg-muted/30 hover:bg-muted/60 active:scale-95'
                }`}
              >
                <span className="text-xl">{emoji}</span>
                <span className="text-xs font-medium text-foreground">{rating}</span>
              </button>
            );
          })}
        </div>

        <div className="flex justify-between text-xs text-muted-foreground px-1">
          <span>Still struggling</span>
          <span>Feeling great</span>
        </div>
      </div>
    </div>
  );
};
