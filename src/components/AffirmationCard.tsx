import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Heart, Volume2 } from 'lucide-react';

interface AffirmationCardProps {
  affirmation: string;
  futureYou: string;
}

export const AffirmationCard = ({ affirmation, futureYou }: AffirmationCardProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [showIntentionInput, setShowIntentionInput] = useState(false);
  const [intention, setIntention] = useState('');
  const [intentionSaved, setIntentionSaved] = useState(false);

  return (
    <Card className="p-4 sm:p-6 bg-gradient-to-br from-primary/5 via-white to-secondary/10 border-border/50 shadow-[var(--shadow-gentle)] transition-[var(--transition-healing)] hover:shadow-[var(--shadow-warm)]">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 hover:bg-accent/20"
            >
              <Volume2 className="h-4 w-4 text-muted-foreground" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 hover:bg-accent/20"
              onClick={() => setIsLiked(!isLiked)}
            >
              <Heart 
                className={`h-4 w-4 transition-colors ${
                  isLiked ? 'text-accent fill-accent' : 'text-muted-foreground'
                }`} 
              />
            </Button>
          </div>
        </div>

        {/* Affirmation */}
        <div className="text-center py-4 sm:py-6">
          <blockquote className="text-lg sm:text-xl font-medium text-foreground leading-relaxed px-2">
            "{affirmation}"
          </blockquote>
        </div>

        {/* Future You Reminder */}
        <div className="bg-gradient-to-br from-slate-700/95 to-slate-800/95 rounded-lg p-3 sm:p-4 border border-slate-600/50 shadow-sm">
          <h4 className="font-medium text-slate-50 mb-2 text-sm sm:text-base">
            Future You Reminder
          </h4>
          <p className="text-xs sm:text-sm text-slate-100/90 leading-relaxed">
            {futureYou}
          </p>
        </div>

      </div>
    </Card>
  );
};