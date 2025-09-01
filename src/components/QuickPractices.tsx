import { useState } from 'react';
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
  content?: string[];
}

const practices: Practice[] = [
  {
    id: '1',
    title: '5-4-3-2-1 Grounding',
    description: 'Notice 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste',
    duration: '2 min',
    category: 'grounding',
    icon: <Brain className="h-4 w-4" />,
    content: [
      "Take a deep breath and look around you.",
      "Name 5 things you can SEE around you right now.",
      "Name 4 things you can HEAR at this moment.",
      "Name 3 things you can TOUCH or feel.",
      "Name 2 things you can SMELL.",
      "Name 1 thing you can TASTE.",
      "Take another deep breath. You are here, you are present, you are safe."
    ]
  },
  {
    id: '2',
    title: 'Self-Worth Affirmations',
    description: 'Powerful reminders of your inherent value and strength',
    duration: '3 min',
    category: 'self-worth',
    icon: <Heart className="h-4 w-4" />,
    content: [
      "I am worthy of love and respect exactly as I am.",
      "My feelings are valid and deserve to be heard.",
      "I have survived 100% of my difficult days so far.",
      "I am learning and growing with each experience.",
      "My presence makes a difference in this world.",
      "I choose to be kind to myself today.",
      "I am enough, just as I am right now.",
      "I deserve peace, joy, and happiness.",
      "My voice matters and my story is important.",
      "I am resilient and capable of handling challenges.",
      "I celebrate my progress, no matter how small.",
      "I trust myself to make good decisions.",
      "I am deserving of good things in my life.",
      "I forgive myself for past mistakes and choose growth.",
      "I am a work in progress, and that's perfectly okay."
    ]
  },
  {
    id: '3',
    title: 'Inner Critic Reframe',
    description: 'Transform harsh self-talk into supportive guidance',
    duration: '3 min',
    category: 'reframe',
    icon: <Shield className="h-4 w-4" />,
    content: [
      "Notice the critical voice in your head right now.",
      "What is it saying to you?",
      "Now imagine your best friend was facing this same situation.",
      "What would you say to support and encourage them?",
      "Speak to yourself with that same kindness.",
      "Replace 'I should' with 'I could' or 'I choose to'.",
      "Replace 'I'm stupid' with 'I'm learning'.",
      "Your inner critic thinks it's protecting you, but you can choose a gentler way."
    ]
  }
];

const categoryColors = {
  grounding: 'bg-primary/10 text-primary border-primary/30',
  'self-worth': 'bg-accent/10 text-accent border-accent/30',
  reframe: 'bg-secondary/20 text-secondary-foreground border-secondary/40',
  compassion: 'bg-success/10 text-success border-success/30'
};

export const QuickPractices = () => {
  const [selectedPractice, setSelectedPractice] = useState<Practice | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isActive, setIsActive] = useState(false);

  const startPractice = (practice: Practice) => {
    setSelectedPractice(practice);
    setCurrentStep(0);
    setIsActive(true);
  };

  const nextStep = () => {
    if (selectedPractice && currentStep < selectedPractice.content!.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completePractice();
    }
  };

  const completePractice = () => {
    setIsActive(false);
    setSelectedPractice(null);
    setCurrentStep(0);
  };

  const goBack = () => {
    setIsActive(false);
    setSelectedPractice(null);
    setCurrentStep(0);
  };

  if (isActive && selectedPractice) {
    return (
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 shadow-[var(--shadow-gentle)]" data-component="quick-practices">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2 mb-2">
              {selectedPractice.icon}
              <h3 className="text-xl font-semibold text-foreground">
                {selectedPractice.title}
              </h3>
            </div>
            <div className="flex justify-center">
              <Badge className={categoryColors[selectedPractice.category]}>
                Step {currentStep + 1} of {selectedPractice.content!.length}
              </Badge>
            </div>
          </div>

          {/* Content */}
          <div className="bg-card/50 p-6 rounded-lg border border-border/30">
            <p className="text-lg text-center text-foreground leading-relaxed">
              {selectedPractice.content![currentStep]}
            </p>
          </div>

          {/* Navigation */}
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={goBack}
              className="flex-1"
            >
              ← Back to Practices
            </Button>
            
            <Button 
              onClick={nextStep}
              className="flex-2 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {currentStep < selectedPractice.content!.length - 1 ? 'Next Step' : 'Complete Practice'}
            </Button>
          </div>

          {/* Progress Indicator */}
          <div className="flex justify-center space-x-2">
            {selectedPractice.content!.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index <= currentStep ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        </div>
      </Card>
    );
  }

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
              onClick={() => startPractice(practice)}
              className="p-4 bg-muted/20 rounded-lg border border-border hover:border-primary/30 transition-[var(--transition-healing)] group cursor-pointer hover:scale-[1.02]"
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

        {/* Info */}
        <div className="text-center pt-2">
          <p className="text-sm text-muted-foreground">
            Click any practice above to begin your guided session
          </p>
        </div>
      </div>
    </Card>
  );
};