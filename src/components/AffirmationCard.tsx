import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Heart, Volume2 } from 'lucide-react';

interface AffirmationCardProps {
  affirmation: string;
  futureYou: string;
  userName?: string;
}

export const AffirmationCard = ({ affirmation, futureYou, userName = "Beautiful Soul" }: AffirmationCardProps) => {
  const [isLiked, setIsLiked] = useState(false);

  return (
    <Card className="p-6 bg-gradient-to-br from-primary/5 via-white to-secondary/10 border-border/50 shadow-[var(--shadow-gentle)] transition-[var(--transition-healing)] hover:shadow-[var(--shadow-warm)]">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Good morning, {userName}
            </h3>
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
        <div className="text-center py-6">
          <blockquote className="text-xl font-medium text-foreground leading-relaxed">
            "{affirmation}"
          </blockquote>
        </div>

        {/* Future You Reminder */}
        <div className="bg-secondary/30 rounded-lg p-4 border border-secondary/50">
          <h4 className="font-medium text-secondary-foreground mb-2">
            Future You Reminder
          </h4>
          <p className="text-sm text-secondary-foreground/80">
            {futureYou}
          </p>
        </div>

        {/* Action Prompt */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-3">
            What's one small way you'll honor this today?
          </p>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-6">
            Reflect & Set Intention
          </Button>
        </div>
      </div>
    </Card>
  );
};