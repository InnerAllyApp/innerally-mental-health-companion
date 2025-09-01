import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { AudioExperience } from './AudioExperience';

interface MoodOption {
  emoji: string;
  label: string;
  value: string;
}

const moodOptions: MoodOption[] = [
  { emoji: '🌱', label: 'Growing', value: 'growing' },
  { emoji: '💙', label: 'Healing', value: 'healing' },
  { emoji: '😌', label: 'Centered', value: 'centered' },
  { emoji: '🌙', label: 'Gentle', value: 'gentle' },
  { emoji: '😔', label: 'Sad', value: 'sad' },
  { emoji: '😰', label: 'Anxious', value: 'anxious' },
  { emoji: '😡', label: 'Angry', value: 'angry' },
  { emoji: '😖', label: 'Overwhelmed', value: 'overwhelmed' },
  { emoji: '😓', label: 'Guilt', value: 'guilt' },
  { emoji: '😳', label: 'Shame', value: 'shame' },
  { emoji: '🆘', label: 'In Crisis', value: 'crisis' },
];

// Crisis moods that trigger immediate support resources
const crisisMoods = ['crisis'];
const concerningMoods = ['sad', 'overwhelmed', 'anxious'];

export const MoodCheckIn = () => {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showCrisisGrounding, setShowCrisisGrounding] = useState(false);
  const [showRegulationChoice, setShowRegulationChoice] = useState(false);
  const [selectedRegulation, setSelectedRegulation] = useState<'audio' | 'practices' | null>(null);
  
  const isCrisisMood = selectedMood && crisisMoods.includes(selectedMood);
  const isConcerningMood = selectedMood && concerningMoods.includes(selectedMood);

  const handleSubmit = () => {
    if (selectedMood) {
      if (isCrisisMood) {
        setShowCrisisGrounding(true);
      } else {
        setShowRegulationChoice(true);
      }
      // Here you would typically save to your data store
    }
  };

  const handlePracticeSelect = (practiceType: string) => {
    setIsSubmitted(true);
    // Here you would trigger the specific grounding practice
    console.log('Selected practice:', practiceType);
  };

  const handleRegulationChoice = (type: 'audio' | 'practices') => {
    setSelectedRegulation(type);
    setIsSubmitted(true);
  };

  // Regulation method choice screen (for non-crisis moods)
  if (showRegulationChoice) {
    return (
      <Card className="p-6 bg-card border-border/50 shadow-[var(--shadow-gentle)]">
        <div className="space-y-4">
          <div className="text-center space-y-2">
            <div className="text-2xl">🌟</div>
            <h3 className="text-lg font-semibold text-foreground">
              How would you like to regulate your emotions?
            </h3>
            <p className="text-sm text-muted-foreground">
              Choose the approach that feels right for you today
            </p>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => handleRegulationChoice('audio')}
              variant="outline"
              className="w-full p-6 h-auto text-left border-primary/30 hover:bg-primary/5"
            >
              <div className="flex items-start gap-4">
                <div className="text-2xl">🎧</div>
                <div>
                  <h4 className="font-medium text-foreground mb-2">Audio Experience</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Immerse yourself in binaural beats and healing soundscapes designed for your current mood
                  </p>
                  <div className="flex gap-2 text-xs text-primary">
                    <span>• Binaural Beats</span>
                    <span>• Curated Soundscapes</span>
                    <span>• Customizable Duration</span>
                  </div>
                </div>
              </div>
            </Button>

            <Button
              onClick={() => handleRegulationChoice('practices')}
              variant="outline"
              className="w-full p-6 h-auto text-left border-primary/30 hover:bg-primary/5"
            >
              <div className="flex items-start gap-4">
                <div className="text-2xl">⏱️</div>
                <div>
                  <h4 className="font-medium text-foreground mb-2">Quick Practices</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Engage in guided mental exercises and grounding techniques that take just minutes
                  </p>
                  <div className="flex gap-2 text-xs text-primary">
                    <span>• 5-4-3-2-1 Grounding</span>
                    <span>• Self-Worth Boost</span>
                    <span>• Inner Critic Reframe</span>
                  </div>
                </div>
              </div>
            </Button>
          </div>

          <Button 
            variant="ghost" 
            onClick={() => setShowRegulationChoice(false)}
            className="w-full text-muted-foreground hover:text-foreground"
          >
            ← Go back to mood selection
          </Button>
        </div>
      </Card>
    );
  }

  // Crisis grounding practices selection screen
  if (showCrisisGrounding) {
    return (
      <Card className="p-6 bg-card border-border/50 shadow-[var(--shadow-gentle)]">
        <div className="space-y-4">
          <div className="text-center space-y-2">
            <div className="text-2xl">🌱</div>
            <h3 className="text-lg font-semibold text-foreground">
              Choose Your Grounding Practice
            </h3>
            <p className="text-sm text-muted-foreground">
              These practices can help you feel more stable and present right now
            </p>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => handlePracticeSelect('5-4-3-2-1')}
              variant="outline"
              className="w-full p-4 h-auto text-left border-primary/30 hover:bg-primary/5"
            >
              <div className="flex items-start gap-3">
                <div className="text-xl">🧠</div>
                <div>
                  <h4 className="font-medium text-foreground mb-1">5-4-3-2-1 Grounding</h4>
                  <p className="text-sm text-muted-foreground">Notice 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste</p>
                  <span className="text-xs text-primary font-medium">2 minutes</span>
                </div>
              </div>
            </Button>

            <Button
              onClick={() => handlePracticeSelect('self-worth')}
              variant="outline"
              className="w-full p-4 h-auto text-left border-primary/30 hover:bg-primary/5"
            >
              <div className="flex items-start gap-3">
                <div className="text-xl">❤️</div>
                <div>
                  <h4 className="font-medium text-foreground mb-1">Self-Worth Boost</h4>
                  <p className="text-sm text-muted-foreground">Three quick reminders of your inherent value and recent accomplishments</p>
                  <span className="text-xs text-primary font-medium">1 minute</span>
                </div>
              </div>
            </Button>

            <Button
              onClick={() => handlePracticeSelect('inner-critic')}
              variant="outline"
              className="w-full p-4 h-auto text-left border-primary/30 hover:bg-primary/5"
            >
              <div className="flex items-start gap-3">
                <div className="text-xl">🛡️</div>
                <div>
                  <h4 className="font-medium text-foreground mb-1">Inner Critic Reframe</h4>
                  <p className="text-sm text-muted-foreground">Transform harsh self-talk into supportive guidance</p>
                  <span className="text-xs text-primary font-medium">3 minutes</span>
                </div>
              </div>
            </Button>
          </div>

          <Button 
            variant="ghost" 
            onClick={() => setShowCrisisGrounding(false)}
            className="w-full text-muted-foreground hover:text-foreground"
          >
            ← Go back to mood selection
          </Button>
        </div>
      </Card>
    );
  }

  if (isSubmitted) {
    // Show the selected regulation experience
    if (selectedRegulation === 'audio' && selectedMood) {
      return (
        <div className="space-y-4">
          <Card className="p-4 bg-gradient-to-br from-success/5 to-success/10 border-success/30">
            <div className="text-center space-y-2">
              <div className="text-xl">🎧</div>
              <h3 className="font-semibold text-success-foreground">Audio Experience Ready</h3>
              <p className="text-sm text-success-foreground/80">
                Your personalized audio experience is prepared for your current mood
              </p>
            </div>
          </Card>
          <AudioExperience selectedMood={selectedMood} isVisible={true} />
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              setIsSubmitted(false);
              setShowCrisisGrounding(false);
              setShowRegulationChoice(false);
              setSelectedRegulation(null);
            }}
            className="w-full border-success/50 text-success hover:bg-success/10"
          >
            ← Start over
          </Button>
        </div>
      );
    }

    if (selectedRegulation === 'practices') {
      return (
        <div className="space-y-4">
          <Card className="p-4 bg-gradient-to-br from-success/5 to-success/10 border-success/30">
            <div className="text-center space-y-2">
              <div className="text-xl">⏱️</div>
              <h3 className="font-semibold text-success-foreground">Quick Practices Ready</h3>
              <p className="text-sm text-success-foreground/80">
                Guided practices are available to help you regulate your emotions
              </p>
            </div>
          </Card>
          {/* Quick Practices component would go here */}
          <div className="p-4 bg-muted/20 rounded-lg text-center">
            <p className="text-muted-foreground">Quick Practices component will be integrated here</p>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              setIsSubmitted(false);
              setShowCrisisGrounding(false);
              setShowRegulationChoice(false);
              setSelectedRegulation(null);
            }}
            className="w-full border-success/50 text-success hover:bg-success/10"
          >
            ← Start over
          </Button>
        </div>
      );
    }

    // Default completion state (for crisis practices)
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
            onClick={() => {
              setIsSubmitted(false);
              setShowCrisisGrounding(false);
              setShowRegulationChoice(false);
              setSelectedRegulation(null);
            }}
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

        {/* Crisis Support Alert */}
        {isCrisisMood && (
          <Alert variant="destructive" className="border-destructive/50 bg-destructive/5">
            <AlertTitle className="text-destructive font-semibold mb-2">
              ⚠️ Immediate Support Available
            </AlertTitle>
            <AlertDescription className="space-y-2">
              <p className="text-destructive/90 mb-3">
                I'm concerned about how you're feeling right now. Please reach out for immediate support.
              </p>
              <div className="space-y-1 text-sm">
                <p className="font-medium text-destructive">Crisis Resources:</p>
                <p>📞 988 - Suicide & Crisis Lifeline</p>
                <p>💬 Text HOME to 741741</p>
                <p>🚨 Call 911 if in immediate danger</p>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Concerning Mood Support */}
        {isConcerningMood && !isCrisisMood && (
          <Alert className="border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20">
            <AlertTitle className="text-amber-700 dark:text-amber-400 font-semibold mb-2">
              💛 You're Not Alone
            </AlertTitle>
            <AlertDescription className="text-amber-700/90 dark:text-amber-300/90">
              <p className="mb-2">
                It's okay to not feel okay. Your feelings are valid, and support is available.
              </p>
              <p className="text-sm">
                Consider reaching out to: 📞 988 (Crisis Lifeline) • 💬 741741 (Crisis Text Line)
              </p>
            </AlertDescription>
          </Alert>
        )}

        {selectedMood && (
          <Button 
            onClick={handleSubmit}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            Record My Mood
          </Button>
        )}
      </div>
    </Card>
  );
};