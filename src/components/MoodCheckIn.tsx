import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { AudioExperience } from './AudioExperience';
import { GroundingPractice } from './GroundingPractice';
import { QuickPractices } from './QuickPractices';
import { AngerProcessing } from './AngerProcessing';
import { SelfWorthExercise } from './SelfWorthExercise';

interface MoodOption {
  emoji: string;
  label: string;
  value: string;
}

interface Pathway {
  id: 'nurture' | 'regulate';
  title: string;
  subtitle: string;
  icon: string;
  description: string;
  moods: MoodOption[];
  gradient: string;
  borderColor: string;
}

// Pathway-specific mood definitions
const nurtureMoods: MoodOption[] = [
  { emoji: '🌱', label: 'Growing', value: 'growing' },
  { emoji: '💙', label: 'Healing', value: 'healing' },
  { emoji: '😌', label: 'Centered', value: 'centered' },
  { emoji: '🌙', label: 'Gentle', value: 'gentle' },
];

const regulateMoods: MoodOption[] = [
  { emoji: '😔', label: 'Sad', value: 'sad' },
  { emoji: '😰', label: 'Anxious', value: 'anxious' },
  { emoji: '😡', label: 'Angry', value: 'angry' },
  { emoji: '😖', label: 'Overwhelmed', value: 'overwhelmed' },
  { emoji: '😓', label: 'Guilt', value: 'guilt' },
  { emoji: '😳', label: 'Shame', value: 'shame' },
  { emoji: '🆘', label: 'In Crisis', value: 'crisis' },
];

const pathways: Pathway[] = [
  {
    id: 'nurture',
    title: 'Nurture & Grow',
    subtitle: 'Enhance this feeling',
    icon: '🌱',
    description: 'Music selection and gentle affirmations to nurture your positive state',
    moods: nurtureMoods,
    gradient: 'bg-gradient-to-br from-[hsl(var(--nurture-primary)_/_0.1)] to-[hsl(var(--nurture-accent)_/_0.1)]',
    borderColor: 'border-[hsl(var(--nurture-primary)_/_0.3)]'
  },
  {
    id: 'regulate',
    title: 'Process & Regulate',
    subtitle: 'Work through this feeling',
    icon: '⚖️',
    description: 'Music, grounding exercises, and deeper support tools for emotional regulation',
    moods: regulateMoods,
    gradient: 'bg-gradient-to-br from-[hsl(var(--regulate-primary)_/_0.1)] to-[hsl(var(--regulate-accent)_/_0.1)]',
    borderColor: 'border-[hsl(var(--regulate-primary)_/_0.3)]'
  }
];

// Crisis moods that trigger immediate support resources
const crisisMoods = ['crisis'];
const concerningMoods = ['guilt', 'shame'];
const supportMoods = ['angry']; // Moods that get "You're Not Alone" message
const noMessageMoods = ['sad', 'anxious', 'overwhelmed']; // Moods with no message

interface MoodCheckInProps {
  isFrequentUser?: boolean;
}

export const MoodCheckIn = ({ isFrequentUser = false }: MoodCheckInProps) => {
  const [selectedPathway, setSelectedPathway] = useState<'nurture' | 'regulate' | null>(null);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showCrisisGrounding, setShowCrisisGrounding] = useState(false);
  const [showRegulationChoice, setShowRegulationChoice] = useState(false);
  const [selectedRegulation, setSelectedRegulation] = useState<'audio' | 'practices' | 'anger-processing' | 'self-worth' | null>(null);
  const [audioType, setAudioType] = useState<'binaural' | 'soundscape'>('binaural');
  
  const isCrisisMood = selectedMood && crisisMoods.includes(selectedMood);
  const isConcerningMood = selectedMood && concerningMoods.includes(selectedMood);

  const handleSubmit = () => {
    console.log('📝 Submit clicked - Mood:', selectedMood, 'Pathway:', selectedPathway);
    if (selectedMood && selectedPathway) {
      if (isCrisisMood) {
        console.log('🆘 Crisis mood detected, showing grounding');
        setShowCrisisGrounding(true);
      } else if (selectedPathway === 'nurture') {
        console.log('🌱 Nurture pathway - directing to audio');
        // Direct to audio experience for nurture pathway
        setSelectedRegulation('audio');
        setIsSubmitted(true);
      } else {
        console.log('⚖️ Regulate pathway - showing choice');
        // Show regulation choice for regulate pathway
        setShowRegulationChoice(true);
      }
    }
  };

  const handlePracticeSelect = (practiceType: string) => {
    setIsSubmitted(true);
    // Here you would trigger the specific grounding practice
    console.log('Selected practice:', practiceType);
  };

  const handleRegulationChoice = (type: 'audio' | 'practices' | 'anger-processing' | 'self-worth', musicType?: 'binaural' | 'soundscape') => {
    console.log('🎯 Regulation choice made:', { type, musicType, selectedMood });
    console.log('🔍 Current state before update:', { selectedRegulation, isSubmitted, showRegulationChoice });
    setSelectedRegulation(type);
    if (musicType) {
      setAudioType(musicType);
      console.log('🎵 Audio type set to:', musicType);
    }
    setShowRegulationChoice(false); // Close the choice screen
    setIsSubmitted(true); // Show the selected experience
    console.log('✅ State should be updated - isSubmitted: true, selectedRegulation:', type);
  };

  const handlePathwaySelect = (pathway: 'nurture' | 'regulate') => {
    console.log('🔄 Pathway selected:', pathway);
    setSelectedPathway(pathway);
    setSelectedMood(null); // Reset mood when switching pathways
  };

  const resetToPathwaySelection = () => {
    setSelectedPathway(null);
    setSelectedMood(null);
    setIsSubmitted(false);
    setShowCrisisGrounding(false);
    setShowRegulationChoice(false);
    setSelectedRegulation(null);
  };

  // Regulation method choice screen (for regulate pathway only)
  if (showRegulationChoice) {
    return (
      <Card className={`p-6 ${pathways[1].gradient} ${pathways[1].borderColor} shadow-[var(--shadow-regulate)]`}>
        <div className="space-y-4">
          <div className="text-center space-y-2">
            <div className="text-2xl">⚖️</div>
            <h3 className="text-lg font-semibold text-[hsl(var(--regulate-foreground))]">
              How would you like to process these feelings?
            </h3>
            <p className="text-sm text-muted-foreground">
              Choose the approach that feels right for you today
            </p>
          </div>

            <div className="space-y-3">
            {/* Healing Soundscapes */}
            <Button
              onClick={() => handleRegulationChoice('audio', 'soundscape')}
              variant="outline"
              className="w-full p-3 sm:p-4 h-auto text-left border-[hsl(var(--regulate-primary)_/_0.3)] hover:bg-[hsl(var(--regulate-primary)_/_0.1)]"
            >
              <div className="flex items-start gap-3">
                <div className="text-xl shrink-0">🌊</div>
                <div className="min-w-0">
                  <h5 className="font-medium text-[hsl(var(--regulate-foreground))] mb-1">Healing Soundscapes</h5>
                  <p className="text-sm text-muted-foreground">
                    Curated environmental sounds to soothe and ground you
                  </p>
                </div>
              </div>
            </Button>

            {/* Anger Processing - Only for angry mood */}
            {selectedMood === 'angry' ? (
              <Button
                onClick={() => handleRegulationChoice('anger-processing')}
                variant="outline"
                className="w-full p-3 sm:p-4 h-auto text-left border-[hsl(var(--regulate-primary)_/_0.3)] hover:bg-[hsl(var(--regulate-primary)_/_0.1)]"
              >
                <div className="flex items-start gap-3">
                  <div className="text-xl shrink-0">💭</div>
                  <div className="min-w-0">
                    <h5 className="font-medium text-[hsl(var(--regulate-foreground))] mb-1">Process Your Anger</h5>
                    <p className="text-sm text-muted-foreground">
                      Guided questions to understand and work through your anger safely
                    </p>
                  </div>
                </div>
              </Button>
            ) : (
              <>
                {/* 5-4-3-2-1 Grounding for non-angry moods */}
                <Button
                  onClick={() => handleRegulationChoice('practices')}
                  variant="outline"
                  className="w-full p-3 sm:p-4 h-auto text-left border-[hsl(var(--regulate-primary)_/_0.3)] hover:bg-[hsl(var(--regulate-primary)_/_0.1)]"
                >
                  <div className="flex items-start gap-3">
                    <div className="text-xl shrink-0">⏱️</div>
                    <div className="min-w-0">
                      <h5 className="font-medium text-[hsl(var(--regulate-foreground))] mb-1">5-4-3-2-1 Grounding</h5>
                      <p className="text-sm text-muted-foreground">
                        Ground yourself using your senses to find calm
                      </p>
                    </div>
                  </div>
                </Button>

                {/* Self-Worth Exercise for non-angry moods */}
                <Button
                  onClick={() => handleRegulationChoice('self-worth')}
                  variant="outline"
                  className="w-full p-3 sm:p-4 h-auto text-left border-[hsl(var(--regulate-primary)_/_0.3)] hover:bg-[hsl(var(--regulate-primary)_/_0.1)]"
                >
                  <div className="flex items-start gap-3">
                    <div className="text-xl shrink-0">💖</div>
                    <div className="min-w-0">
                      <h5 className="font-medium text-[hsl(var(--regulate-foreground))] mb-1">Self-Worth Exercise</h5>
                      <p className="text-sm text-muted-foreground">
                        Guided exercises to strengthen your sense of self-worth
                      </p>
                    </div>
                  </div>
                </Button>
              </>
            )}
          </div>

          <Button 
            variant="ghost" 
            onClick={() => setShowRegulationChoice(false)}
            className="w-full text-muted-foreground hover:text-[hsl(var(--regulate-foreground))]"
          >
            ← Go back to mood selection
          </Button>
        </div>
      </Card>
    );
  }

  // Crisis grounding or submitted experiences
  if (showCrisisGrounding || (isSubmitted && isCrisisMood)) {
    return (
      <div className="space-y-4">
        {selectedMood === 'crisis' && (
          <GroundingPractice onComplete={() => {
            setShowCrisisGrounding(false);
            setIsSubmitted(true);
          }} />
        )}
        
        {isSubmitted && !showCrisisGrounding && (
          <div className="space-y-4">
            <Card className="p-4 bg-gradient-to-br from-success/5 to-success/10 border-success/30">
              <div className="text-center space-y-2">
                <div className="text-xl">🌟</div>
                <h3 className="font-semibold text-[hsl(186,85%,50%)]">Practice Complete</h3>
                <p className="text-sm text-[hsl(186,85%,50%)]/80">
                  You've taken an important step in caring for yourself
                </p>
              </div>
            </Card>
            <Button 
              variant="outline" 
              size="sm"
              onClick={resetToPathwaySelection}
              className="w-full border-success/50 text-success hover:bg-success/10"
            >
              ← Check in again
            </Button>
          </div>
        )}
      </div>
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
              <h3 className="font-semibold text-[hsl(186,85%,50%)]">Audio Experience Ready</h3>
              <p className="text-sm text-[hsl(186,85%,50%)]/80">
                Your personalized audio experience is prepared for your current mood
              </p>
            </div>
          </Card>
          <AudioExperience selectedMood={selectedMood} isVisible={true} audioType={audioType} />
          <Button 
            variant="outline" 
            size="sm"
            onClick={resetToPathwaySelection}
            className="w-full border-success/50 text-success hover:bg-success/10"
          >
            ← Start over
          </Button>
        </div>
      );
    }

    if (selectedRegulation === 'anger-processing') {
      return (
        <div className="space-y-4">
          <AngerProcessing onComplete={() => {
            setIsSubmitted(false);
            resetToPathwaySelection();
          }} />
        </div>
      );
    }

    if (selectedRegulation === 'practices') {
      return (
        <div className="space-y-4">
          <GroundingPractice onComplete={() => {
            setIsSubmitted(false);
            resetToPathwaySelection();
          }} />
        </div>
      );
    }

    if (selectedRegulation === 'self-worth') {
      return (
        <div className="space-y-4">
          <SelfWorthExercise onComplete={() => {
            setIsSubmitted(false);
            resetToPathwaySelection();
          }} />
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
            onClick={resetToPathwaySelection}
            className="border-success/50 text-success hover:bg-success/10"
          >
            Check in again
          </Button>
        </div>
      </Card>
    );
  }

  // Show pathway selection if no pathway is selected
  if (!selectedPathway) {
    return (
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 shadow-[var(--shadow-gentle)]">
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h3 className="text-xl font-semibold text-foreground">
              {isFrequentUser ? "How has your energy shifted?" : "How are you feeling right now?"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {isFrequentUser 
                ? "Let's check in with any changes since your last visit" 
                : "Choose the path that best describes your emotional needs today"
              }
            </p>
          </div>

          <div className="space-y-4">
            {pathways.map((pathway) => (
              <Button
                key={pathway.id}
                onClick={() => handlePathwaySelect(pathway.id)}
                variant="outline"
                className={`w-full p-4 sm:p-6 h-auto text-left ${pathway.gradient} ${pathway.borderColor} hover:scale-[1.02] transition-[var(--transition-healing)] flex-shrink-0`}
              >
                <div className="flex items-start gap-3 sm:gap-4 w-full min-h-0">
                  <div className="text-2xl sm:text-3xl shrink-0 leading-none">{pathway.icon}</div>
                  <div className="flex-1 min-w-0 space-y-2 sm:space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                      <h4 className="text-base sm:text-lg font-semibold text-foreground leading-tight">{pathway.title}</h4>
                      <span className="text-sm text-muted-foreground">— {pathway.subtitle}</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {pathway.description}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {pathway.moods.map((mood) => (
                        <span
                          key={mood.value}
                          className="inline-flex items-center gap-1.5 text-xs bg-muted/40 px-2.5 py-1 rounded-full shrink-0"
                        >
                          <span className="text-xs">{mood.emoji}</span>
                          <span className="hidden sm:inline text-xs">{mood.label}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  // Show mood selection for selected pathway
  const currentPathway = pathways.find(p => p.id === selectedPathway)!;
  
  return (
    <Card className={`p-6 ${currentPathway.gradient} ${currentPathway.borderColor} shadow-[var(--shadow-gentle)]`}>
      <div className="space-y-4">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl">{currentPathway.icon}</span>
            <h3 className="text-lg font-semibold text-foreground">
              {currentPathway.title}
            </h3>
          </div>
          <p className="text-sm text-muted-foreground">
            Select the feeling that best matches your current state
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {currentPathway.moods.map((mood) => (
            <button
              key={mood.value}
              onClick={() => {
                console.log('🎭 Mood selected:', mood.value);
                setSelectedMood(mood.value);
              }}
              className={`p-3 rounded-lg border transition-[var(--transition-healing)] text-center hover:scale-105 ${
                selectedMood === mood.value
                  ? `${selectedPathway === 'nurture' ? 'bg-[hsl(var(--nurture-primary)_/_0.2)] border-[hsl(var(--nurture-primary))] text-[hsl(var(--nurture-primary))]' : 'bg-[hsl(var(--regulate-primary)_/_0.2)] border-[hsl(var(--regulate-primary))] text-[hsl(var(--regulate-primary))]'}`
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

        {/* Concerning Mood Support - Only guilt & shame get hotline */}
        {selectedMood && concerningMoods.includes(selectedMood) && (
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

        {/* Support Message - angry gets simplified message */}
        {selectedMood && supportMoods.includes(selectedMood) && (
          <Alert className="border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20">
            <AlertTitle className="text-amber-700 dark:text-amber-400 font-semibold mb-2">
              You're Not Alone
            </AlertTitle>
            <AlertDescription className="text-amber-700/90 dark:text-amber-300/90">
              It's okay to not feel okay. Your feelings are valid, and support is available.
            </AlertDescription>
          </Alert>
        )}

        <div className="flex gap-3">
          <Button 
            variant="ghost" 
            onClick={resetToPathwaySelection}
            className="flex-1 text-muted-foreground hover:text-foreground"
          >
            ← Back to pathways
          </Button>
          
          {selectedMood && (
            <Button 
              onClick={handleSubmit}
              className={`flex-1 ${
                selectedPathway === 'nurture' 
                  ? 'bg-[hsl(var(--nurture-primary))] hover:bg-[hsl(var(--nurture-primary)_/_0.9)] text-white' 
                  : 'bg-[hsl(var(--regulate-primary))] hover:bg-[hsl(var(--regulate-primary)_/_0.9)] text-white'
              }`}
            >
              Continue
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};