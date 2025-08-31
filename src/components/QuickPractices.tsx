import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Heart, Brain, Shield } from 'lucide-react';

interface Practice {
  id: string;
  title: string;
  description: string;
  duration: string;
  category: 'grounding' | 'self-worth' | 'reframe' | 'compassion';
  icon: React.ReactNode;
}

const practices: Practice[] = [
  {
    id: '1',
    title: '5-4-3-2-1 Grounding',
    description: 'Notice 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste',
    duration: '2 min',
    category: 'grounding',
    icon: <Brain className="h-4 w-4" />
  },
  {
    id: '2',
    title: 'Self-Worth Boost',
    description: 'Three quick reminders of your inherent value and recent accomplishments',
    duration: '1 min',
    category: 'self-worth',
    icon: <Heart className="h-4 w-4" />
  },
  {
    id: '3',
    title: 'Inner Critic Reframe',
    description: 'Transform harsh self-talk into supportive guidance',
    duration: '3 min',
    category: 'reframe',
    icon: <Shield className="h-4 w-4" />
  }
];

const categoryColors = {
  grounding: 'bg-primary/10 text-primary border-primary/30',
  'self-worth': 'bg-accent/10 text-accent border-accent/30',
  reframe: 'bg-secondary/20 text-secondary-foreground border-secondary/40',
  compassion: 'bg-success/10 text-success border-success/30'
};

export const QuickPractices = () => {
  return (
    <Card className="p-6 bg-card border-border/50 shadow-[var(--shadow-gentle)]" data-component="quick-practices">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">
            Quick Practices
          </h3>
        </div>

        {/* Practices Grid */}
        <div className="space-y-3">
          {practices.map((practice) => (
            <div
              key={practice.id}
              className="p-4 bg-muted/20 rounded-lg border border-border hover:border-primary/30 transition-[var(--transition-healing)] group cursor-pointer"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-white rounded-md shadow-sm">
                    {practice.icon}
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground group-hover:text-primary transition-colors">
                      {practice.title}
                    </h4>
                    <Badge 
                      variant="outline" 
                      className={`text-xs mt-1 ${categoryColors[practice.category]}`}
                    >
                      {practice.category}
                    </Badge>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                  {practice.duration}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {practice.description}
              </p>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button 
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Start Practice
          </Button>
          <Button 
            variant="outline" 
            className="border-border hover:bg-muted/50"
          >
            Browse All
          </Button>
        </div>
      </div>
    </Card>
  );
};