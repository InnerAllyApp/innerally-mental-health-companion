import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, Volume2, Headphones, ExternalLink, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface AudioExperienceProps {
  selectedMood: string | null;
  isVisible: boolean;
  audioType?: 'binaural' | 'soundscape';
}

const moodToFrequency = {
  growing: { base: 40, beat: 40 },
  healing: { base: 528, beat: 4 },
  centered: { base: 396, beat: 10 },
  gentle: { base: 432, beat: 6 },
  sad: { base: 432, beat: 8 },
  anxious: { base: 528, beat: 6 },
  angry: { base: 528, beat: 8 },
  overwhelmed: { base: 432, beat: 4 },
  guilt: { base: 528, beat: 6 },
  shame: { base: 432, beat: 4 },
  crisis: { base: 528, beat: 4 }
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
    { name: 'Rainy Day', url: 'https://mynoise.net/NoiseMachines/rainNoiseGenerator.php?l=40404040404040404040' }
  ],
  anxious: [
    { name: 'Tibetan Choir', url: 'https://mynoise.net/NoiseMachines/throatSingingDroneGenerator.php?l=40404040404040404040' }
  ],
  angry: [
    { name: 'Fireplace', url: 'https://mynoise.net/NoiseMachines/fireNoiseGenerator.php?l=40404040404040404040' }
  ],
  overwhelmed: [
    { name: 'Healing Water', url: 'https://mynoise.net/NoiseMachines/healingWaterSoundscapeGenerator.php' },
    { name: 'Binaural Harmonics @ 8hz', url: 'https://mynoise.net/NoiseMachines/pureBinauralBrainwaveGenerator.php' },
    { name: 'Twin Black Lodge', url: 'https://mynoise.net/NoiseMachines/twinBlackLodgesSoundscapeGenerator.php' }
  ],
  guilt: [
    { name: 'Healing Water', url: 'https://mynoise.net/NoiseMachines/healingWaterSoundscapeGenerator.php?l=40404040404040404040' }
  ],
  shame: [
    { name: 'Floating', url: 'https://mynoise.net/NoiseMachines/floatingGenerator.php?l=30303030303030303030' }
  ],
  crisis: [
    { name: 'Floating', url: 'https://mynoise.net/NoiseMachines/floatingGenerator.php?l=30303030303030303030' },
    { name: 'Zen Garden', url: 'https://mynoise.net/NoiseMachines/zenGardenNoiseGenerator.php?l=40404040404040404040' }
  ]
} as const;

export const AudioExperience = ({ selectedMood, isVisible, audioType: initialAudioType }: AudioExperienceProps) => {
  // Nurture moods only show soundscapes, no binaural option
  const isNurtureMood = selectedMood && ['growing', 'healing', 'centered', 'gentle'].includes(selectedMood);
  
  console.log('🎵 AudioExperience props:', { selectedMood, isVisible, initialAudioType, isNurtureMood });
  
  const [audioType, setAudioType] = useState<'binaural' | 'soundscape'>(() => {
    if (isNurtureMood) return 'soundscape';
    // Always respect the initialAudioType when provided
    if (initialAudioType) return initialAudioType;
    return localStorage.getItem('preferred-audio-type') as 'binaural' | 'soundscape' || 'binaural';
  });
  const [selectedSoundscape, setSelectedSoundscape] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState([0.3]);
  const [duration, setDuration] = useState([5]);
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

      const leftOsc = context.createOscillator();
      const rightOsc = context.createOscillator();
      
      const gainNode = context.createGain();
      gainNode.gain.value = volume[0];
      gainNodeRef.current = gainNode;

      const merger = context.createChannelMerger(2);
      const leftGain = context.createGain();
      const rightGain = context.createGain();

      leftOsc.frequency.value = frequencies.base;
      rightOsc.frequency.value = frequencies.base + frequencies.beat;

      leftOsc.type = 'sine';
      rightOsc.type = 'sine';

      leftOsc.connect(leftGain);
      rightOsc.connect(rightGain);
      leftGain.connect(merger, 0, 0);
      rightGain.connect(merger, 0, 1);
      merger.connect(gainNode);
      gainNode.connect(context.destination);

      oscillatorsRef.current = { left: leftOsc, right: rightOsc };

      leftOsc.start();
      rightOsc.start();

      setIsPlaying(true);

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

  if (selectedMood === 'crisis') {
    return (
      <Card className="p-4 bg-destructive/10 border-destructive/30 mt-4">
        <div className="space-y-4">
          <div className="text-center space-y-3">
            <div className="text-2xl">🆘</div>
            <h3 className="text-lg font-semibold text-destructive">Crisis Support Available</h3>
            <p className="text-sm text-muted-foreground">
              When in crisis, grounding techniques can provide immediate relief.
            </p>
          </div>
          <div className="text-xs text-center text-muted-foreground bg-muted/20 p-3 rounded-lg">
            <p className="mb-2"><strong>Need immediate help?</strong></p>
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
        <div className="flex items-center gap-2">
          <Headphones className="h-5 w-5 text-primary" />
          <h4 className="font-medium text-foreground">
            {moodLabels[selectedMood as keyof typeof moodLabels]}
          </h4>
        </div>

        <div className="space-y-4">
          {(() => {
            console.log('🎛️ Audio controls:', { audioType, isNurtureMood, frequencies });
            return null;
          })()}
          {audioType === 'binaural' ? (
            <div className="space-y-4">
              {frequencies && (
                <>
                   <div className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
                     <p className="mb-1"><strong>Base Frequency:</strong> {frequencies.base}Hz</p>
                     <p className="mb-2"><strong>Binaural Beat:</strong> {frequencies.beat}Hz</p>
                     <p className="text-xs">🎧 <strong>Headphones required for binaural effect</strong></p>
                   </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        Duration: {duration[0]} minutes
                      </label>
                      <Slider value={duration} onValueChange={setDuration} max={30} min={1} step={1} className="w-full" />
                    </div>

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
                      <Slider value={volume} onValueChange={handleVolumeChange} max={1} min={0} step={0.1} className="w-full" />
                    </div>
                  </div>

                  <Button
                    onClick={isPlaying ? stopAudio : startAudio}
                    className={`w-full ${isPlaying ? 'bg-secondary hover:bg-secondary/90' : 'bg-primary hover:bg-primary/90'}`}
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
            </div>
          ) : (
            <div className="space-y-4">
              {soundscapes && (
                <>
                    <div className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
                      <p className="text-xs">
                        🎧 Headphones recommended. Choose a soundscape for a therapeutic session.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {isNurtureMood ? (
                        <div className="space-y-2">
                          {selectedMood === 'growing' && (
                            <>
                              <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                🌱 Growing
                              </h4>
                              {soundscapeConfig.growing.map((soundscape, index) => (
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
                            </>
                          )}

                          {selectedMood === 'healing' && (
                            <>
                              <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                💙 Healing
                              </h4>
                              {soundscapeConfig.healing.map((soundscape, index) => (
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
                            </>
                          )}

                          {selectedMood === 'centered' && (
                            <>
                              <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                😌 Centered
                              </h4>
                              {soundscapeConfig.centered.map((soundscape, index) => (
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
                            </>
                          )}

                          {selectedMood === 'gentle' && (
                            <>
                              <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                🌙 Gentle
                              </h4>
                              {soundscapeConfig.gentle.map((soundscape, index) => (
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
                            </>
                          )}
                        </div>
                      ) : (
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-foreground">Select your soundscape:</p>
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
                    )}
                  </div>
                  
                  {selectedSoundscape && (
                    <div className="space-y-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                      <p className="text-sm font-medium text-foreground">
                        Binaural Configuration for {selectedSoundscape}:
                      </p>
                      
                      {frequencies && (
                        <div className="text-xs text-muted-foreground space-y-1">
                          <p>Base Frequency: {frequencies.base}Hz</p>
                          <p>Binaural Beat: {frequencies.beat}Hz</p>
                        </div>
                      )}

                      <div className="space-y-3">
                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Duration: {duration[0]} minutes
                          </label>
                          <Slider value={duration} onValueChange={setDuration} max={30} min={1} step={1} className="w-full" />
                        </div>

                        <div>
                          <label className="text-sm font-medium text-foreground mb-2 block">
                            Volume: {Math.round(volume[0] * 100)}%
                          </label>
                          <Slider value={volume} onValueChange={handleVolumeChange} max={1} min={0} step={0.1} className="w-full" />
                        </div>
                      </div>

                      <Button
                        onClick={isPlaying ? stopAudio : startAudio}
                        className={`w-full ${isPlaying ? 'bg-secondary hover:bg-secondary/90' : 'bg-primary hover:bg-primary/90'}`}
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="h-4 w-4 mr-2" />
                            Stop Curated Experience
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 mr-2" />
                            Start Curated Experience
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};