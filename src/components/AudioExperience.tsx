import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Play, Pause, Volume2, Headphones, ExternalLink, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface AudioExperienceProps {
  selectedMood: string | null;
  isVisible: boolean;
}

const moodToFrequency = {
  growing: { base: 40, beat: 40 }, // Gamma waves for focus
  healing: { base: 528, beat: 4 }, // Love frequency + delta
  centered: { base: 396, beat: 10 }, // Root chakra + alpha
  gentle: { base: 432, beat: 6 }, // Healing frequency + theta
  sad: { base: 432, beat: 8 }, // Healing frequency + alpha
  anxious: { base: 528, beat: 6 }, // Love frequency + theta
  angry: { base: 528, beat: 8 }, // Love frequency + alpha
  overwhelmed: { base: 432, beat: 4 }, // Healing frequency + delta
  guilt: { base: 528, beat: 6 }, // Love frequency + theta
  shame: { base: 432, beat: 4 }, // Healing frequency + delta
  crisis: { base: 528, beat: 4 } // Love frequency + delta
} as const;

const soundscapeConfig = {
  growing: [
    { name: 'Autumn Walk', url: 'https://mynoise.net/NoiseMachines/autumnWalkSoundscapeGenerator.php?l=40404040404020202020' },
    { name: 'Primeval Forest', url: 'https://mynoise.net/NoiseMachines/primevalEuropeanForestSoundscapeGenerator.php?l=30303030303030303030' },
    { name: 'Take It Easy', url: 'https://mynoise.net/NoiseMachines/paulNagleSequenceGenerator.php?l=40404040404040404040' }
  ],
  healing: [
    { name: 'Singing Bowls', url: 'https://mynoise.net/NoiseMachines/singingBowlsDroneGenerator.php?l=50505050505050505050' },
    { name: 'Temple Bells', url: 'https://mynoise.net/NoiseMachines/windchimesGenerator.php?l=40404040404040404040' },
    { name: 'Zen Garden', url: 'https://mynoise.net/NoiseMachines/magicMeditationGenerator.php?l=40404040404040404040' }
  ],
  centered: [
    { name: 'Bamboo Garden', url: 'https://mynoise.net/NoiseMachines/bambooGardenSoundscapeGenerator.php?l=40404040404040404040' },
    { name: 'Japanese Garden', url: 'https://mynoise.net/NoiseMachines/japaneseGardenSoundscapeGenerator.php?l=30303030303030303030' },
    { name: 'Spring Walk', url: 'https://mynoise.net/NoiseMachines/springWalkSoundscapeGenerator.php?l=40404040404020202020' }
  ],
  gentle: [
    { name: 'Sleeping Dragon', url: 'https://mynoise.net/NoiseMachines/sleepingDragonToneGenerator.php?l=40404040404040404040' },
    { name: 'Anamnesis', url: 'https://mynoise.net/NoiseMachines/anamnesisSoundscapeGenerator.php?l=40404040404040404040' }
  ],
  sad: [
    { name: 'Rainy Day', url: 'https://mynoise.net/NoiseMachines/rainNoiseGenerator.php?l=40404040404040404040' },
    { name: 'Irish Coast', url: 'https://mynoise.net/NoiseMachines/windSeaRainNoiseGenerator.php?l=30303030303030303030' }
  ],
  anxious: [
    { name: 'Tibetan Choir', url: 'https://mynoise.net/NoiseMachines/throatSingingDroneGenerator.php?l=40404040404040404040' },
    { name: 'Binaural Beats', url: 'https://mynoise.net/NoiseMachines/binauralBrainwaveGenerator.php?l=40404040404040404040' },
    { name: 'Night Blue', url: 'https://mynoise.net/NoiseMachines/blueJazzGenerator.php?l=30303030303030303030' }
  ],
  angry: [
    { name: 'Fireplace', url: 'https://mynoise.net/NoiseMachines/fireNoiseGenerator.php?l=40404040404040404040' },
    { name: 'Cosy Rain', url: 'https://mynoise.net/NoiseMachines/customRainOnWindow.php?l=40404040404020202020' },
    { name: 'Alpha Omega', url: 'https://mynoise.net/NoiseMachines/darkAmbientGuitarSoundscape.php?l=30303030303030303030' }
  ],
  overwhelmed: [
    { name: 'Binaural Brainwave', url: 'https://mynoise.net/NoiseMachines/binauralBrainwaveGenerator.php?l=40404040404040404040' },
    { name: 'Silk and Hopes', url: 'https://mynoise.net/NoiseMachines/raphaelAlongTheSilkRoad.php?l=40404040404040404040' }
  ],
  guilt: [
    { name: 'Healing Water', url: 'https://mynoise.net/NoiseMachines/healingWaterSoundscapeGenerator.php?l=40404040404040404040' },
    { name: 'Anamnesis', url: 'https://mynoise.net/NoiseMachines/anamnesisSoundscapeGenerator.php?l=40404040404040404040' }
  ],
  shame: [
    { name: 'Floating', url: 'https://mynoise.net/NoiseMachines/floatingGenerator.php?l=30303030303030303030' },
    { name: 'Sleeping Dragon', url: 'https://mynoise.net/NoiseMachines/sleepingDragonToneGenerator.php?l=40404040404040404040' }
  ],
  crisis: [
    { name: 'Floating', url: 'https://mynoise.net/NoiseMachines/floatingGenerator.php?l=30303030303030303030' },
    { name: 'Zen Garden', url: 'https://mynoise.net/NoiseMachines/zenGardenNoiseGenerator.php?l=40404040404040404040' },
    { name: 'Japanese Oase', url: 'https://mynoise.net/NoiseMachines/japaneseOaseGenerator.php?l=30303030303030303030' }
  ]
} as const;

export const AudioExperience = ({ selectedMood, isVisible }: AudioExperienceProps) => {
  const [audioType, setAudioType] = useState<'binaural' | 'soundscape'>(() => {
    return localStorage.getItem('preferred-audio-type') as 'binaural' | 'soundscape' || 'binaural';
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState([0.3]);
  const [duration, setDuration] = useState([5]); // minutes
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<{ left: OscillatorNode; right: OscillatorNode } | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const frequencies = selectedMood ? moodToFrequency[selectedMood as keyof typeof moodToFrequency] : null;
  const soundscapes = selectedMood ? soundscapeConfig[selectedMood as keyof typeof soundscapeConfig] : null;

  useEffect(() => {
    localStorage.setItem('preferred-audio-type', audioType);
  }, [audioType]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const startAudio = async () => {
    if (!frequencies) return;

    try {
      audioContextRef.current = new AudioContext();
      const context = audioContextRef.current;

      // Create oscillators for left and right channels
      const leftOsc = context.createOscillator();
      const rightOsc = context.createOscillator();
      
      // Create gain node for volume control
      const gainNode = context.createGain();
      gainNode.gain.value = volume[0];
      gainNodeRef.current = gainNode;

      // Create stereo panner for left/right separation
      const merger = context.createChannelMerger(2);
      const leftGain = context.createGain();
      const rightGain = context.createGain();

      // Set frequencies (binaural beat = difference between ears)
      leftOsc.frequency.value = frequencies.base;
      rightOsc.frequency.value = frequencies.base + frequencies.beat;

      leftOsc.type = 'sine';
      rightOsc.type = 'sine';

      // Connect audio graph
      leftOsc.connect(leftGain);
      rightOsc.connect(rightGain);
      leftGain.connect(merger, 0, 0);
      rightGain.connect(merger, 0, 1);
      merger.connect(gainNode);
      gainNode.connect(context.destination);

      // Store oscillators
      oscillatorsRef.current = { left: leftOsc, right: rightOsc };

      // Start oscillators
      leftOsc.start();
      rightOsc.start();

      setIsPlaying(true);

      // Auto-stop after duration
      setTimeout(() => {
        stopAudio();
      }, duration[0] * 60 * 1000);

    } catch (error) {
      console.error('Error starting binaural audio:', error);
    }
  };

  const stopAudio = () => {
    if (oscillatorsRef.current) {
      oscillatorsRef.current.left.stop();
      oscillatorsRef.current.right.stop();
      oscillatorsRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setIsPlaying(false);
  };

  const handleVolumeChange = (newVolume: number[]) => {
    setVolume(newVolume);
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = newVolume[0];
    }
  };

  const handleSoundscapeClick = (url: string, name: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (!isVisible || !selectedMood) return null;

  const moodLabels = {
    growing: 'Focused Growth',
    healing: 'Deep Healing',
    centered: 'Inner Balance',
    gentle: 'Gentle Calm',
    sad: 'Comforting Presence',
    anxious: 'Soothing Relief',
    angry: 'Calming Release',
    overwhelmed: 'Grounding Peace',
    crisis: 'Safe Harbor'
  };

  // Crisis mode special handling
  if (selectedMood === 'crisis') {
    return (
      <Card className="p-4 bg-destructive/10 border-destructive/30 mt-4">
        <div className="space-y-4">
          <div className="text-center space-y-3">
            <div className="text-2xl">🆘</div>
            <h3 className="text-lg font-semibold text-destructive">
              Crisis Support Available
            </h3>
            <p className="text-sm text-muted-foreground">
              When in crisis, grounding techniques can provide immediate relief. Let's focus on what helps right now.
            </p>
          </div>

          <div className="bg-muted/30 p-4 rounded-lg space-y-3">
            <h4 className="font-medium text-foreground flex items-center gap-2">
              <span className="text-lg">🌱</span>
              Quick Grounding Practice
            </h4>
            <p className="text-sm text-muted-foreground">
              Start with our 5-4-3-2-1 grounding technique - it works on any device and takes just 2 minutes.
            </p>
            <Button 
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-base py-3"
              onClick={() => {
                const quickPracticeElement = document.querySelector('[data-component="quick-practices"]');
                if (quickPracticeElement) {
                  quickPracticeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                  // Fallback: scroll to top where Quick Practices typically are
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            >
              Start Quick Practice Now
            </Button>
          </div>

          <div className="text-xs text-center text-muted-foreground bg-muted/20 p-3 rounded-lg">
            <p className="mb-2">
              <strong>Need immediate help?</strong>
            </p>
            <p>Crisis Text Line: Text HOME to 741741</p>
            <p>National Suicide Prevention Lifeline: 988</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4 bg-primary/5 border-primary/20 mt-4">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <Headphones className="h-5 w-5 text-primary" />
          <h4 className="font-medium text-foreground">
            Audio Experience: {moodLabels[selectedMood as keyof typeof moodLabels]}
          </h4>
        </div>

        {/* Audio Type Tabs */}
        <Tabs value={audioType} onValueChange={(value) => setAudioType(value as 'binaural' | 'soundscape')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="binaural">Binaural Beats</TabsTrigger>
            <TabsTrigger value="soundscape">Soundscapes</TabsTrigger>
          </TabsList>

          {/* Binaural Beats Tab */}
          <TabsContent value="binaural" className="space-y-4 mt-4">
            {frequencies && (
              <>
                {/* Audio Info */}
                <div className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
                  <p className="mb-1">
                    <strong>Base Frequency:</strong> {frequencies.base}Hz
                  </p>
                  <p className="mb-2">
                    <strong>Binaural Beat:</strong> {frequencies.beat}Hz
                  </p>
                  <p className="text-xs">
                    🎧 <strong>Headphones required</strong> for binaural effect
                  </p>
                </div>

                {/* Controls */}
                <div className="space-y-3">
                  {/* Duration Control */}
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Duration: {duration[0]} minutes
                    </label>
                    <Slider
                      value={duration}
                      onValueChange={setDuration}
                      max={30}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  {/* Volume Control */}
                  <div>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <label className="text-sm font-medium text-foreground mb-2 block flex items-center gap-1 cursor-help">
                            <Volume2 className="h-4 w-4" />
                            <Info className="h-3 w-3" />
                            Volume: {Math.round(volume[0] * 100)}%
                          </label>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Start with lower volume - your nervous system will guide you to the right level</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <Slider
                      value={volume}
                      onValueChange={handleVolumeChange}
                      max={1}
                      min={0}
                      step={0.1}
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Play/Stop Button */}
                <Button
                  onClick={isPlaying ? stopAudio : startAudio}
                  className={`w-full ${
                    isPlaying 
                      ? 'bg-secondary hover:bg-secondary/90' 
                      : 'bg-primary hover:bg-primary/90'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4 mr-2" />
                      Stop Audio
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Start Binaural Session
                    </>
                  )}
                </Button>
              </>
            )}
          </TabsContent>

          {/* Soundscapes Tab */}
          <TabsContent value="soundscape" className="space-y-4 mt-4">
            {soundscapes && (
              <>
                {/* Preparation Info */}
                <div className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
                  <p className="mb-2">
                    <strong>Guided Soundscape Experience</strong>
                  </p>
                  <p className="text-xs mb-2">
                    These soundscapes will open MyNoise.net in a new tab with optimized settings for your current mood.
                  </p>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <p className="text-xs flex items-center gap-1 cursor-help">
                          <Info className="h-3 w-3" />
                          💡 Volume tip
                        </p>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Start with lower volume - your nervous system will guide you to the right level</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>

                {/* Soundscape Options */}
                <div className="space-y-2">
                  {soundscapes.map((soundscape, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      onClick={() => handleSoundscapeClick(soundscape.url, soundscape.name)}
                      className="w-full justify-between bg-muted/20 hover:bg-muted/40 border-primary/20"
                    >
                      <span>{soundscape.name}</span>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  ))}
                </div>

                {/* Post-session guidance */}
                <div className="text-xs text-muted-foreground bg-muted/20 p-3 rounded-lg">
                  <p>
                    💫 <strong>After your session:</strong> Return here to continue your healing journey
                  </p>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Card>
  );
};