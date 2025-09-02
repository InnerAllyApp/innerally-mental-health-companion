import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Sparkles } from 'lucide-react';

interface VisionItem {
  id: string;
  title: string;
  description: string;
  progress: number;
}

const sampleVisions: VisionItem[] = [
  {
    id: '1',
    title: 'Confident Decision-Maker',
    description: 'Someone who trusts their intuition and acts with self-assurance',
    progress: 65
  },
  {
    id: '2',
    title: 'Emotionally Secure Partner',
    description: 'Feeling safe and valued in relationships without constant worry',
    progress: 40
  },
  {
    id: '3',
    title: 'Self-Compassionate Friend',
    description: 'Speaking to myself with the kindness I show others',
    progress: 75
  }
];

export const VisionBoard = () => {
  return (
    <Card className="p-3 sm:p-6 bg-gradient-to-br from-accent/5 via-white to-accent/10 border-border/50 shadow-[var(--shadow-gentle)]">
      <div className="space-y-3 sm:space-y-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-accent" />
            <h3 className="text-base sm:text-lg font-semibold text-foreground">
              Your Identity Vision
            </h3>
          </div>
          <Button 
            size="sm" 
            variant="outline"
            className="border-accent/50 text-accent hover:bg-accent/10 w-full sm:w-auto"
          >
            <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
            Add Vision
          </Button>
        </div>

        {/* Vision Items */}
        <div className="space-y-2 sm:space-y-3">
          {sampleVisions.map((vision) => (
            <div
              key={vision.id}
              className="p-3 sm:p-4 bg-white/80 rounded-lg border border-accent/20 hover:border-accent/40 transition-[var(--transition-healing)]"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-0 mb-2">
                <h4 className="font-medium text-foreground text-sm sm:text-base">{vision.title}</h4>
                <span className="text-xs text-accent font-semibold bg-accent/10 px-2 py-1 rounded-full self-start">
                  {vision.progress}%
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3">
                {vision.description}
              </p>
              
              {/* Progress Bar */}
              <div className="w-full bg-muted/50 rounded-full h-1.5 sm:h-2">
                <div
                  className="bg-gradient-to-r from-accent to-accent/80 h-1.5 sm:h-2 rounded-full transition-all duration-500"
                  style={{ width: `${vision.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Action Button */}
        <Button 
          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground mt-3 sm:mt-4 text-sm sm:text-base"
        >
          Explore Full Vision Board
        </Button>
      </div>
    </Card>
  );
};