import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, Volume2, Headphones } from 'lucide-react';

interface BinauralAudioProps {
  selectedMood: string | null;
  isVisible: boolean;
}

const moodToFrequency = {
  radiant: { base: 528, beat: 6 }, // Love frequency + theta
  peaceful: { base: 432, beat: 4 }, // Healing frequency + delta
  growing: { base: 40, beat: 40 }, // Gamma waves for focus
  grateful: { base: 528, beat: 8 }, // Love frequency + alpha
  centered: { base: 396, beat: 10 }, // Root chakra + alpha
  healing: { base: 528, beat: 4 }, // Love frequency + delta
  gentle: { base: 432, beat: 6 }, // Healing frequency + theta
  reflective: { base: 741, beat: 8 } // Intuition frequency + alpha
} as const;

export const BinauralAudio = ({ selectedMood, isVisible }: BinauralAudioProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState([0.3]);
  const [duration, setDuration] = useState([5]); // minutes
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<{ left: OscillatorNode; right: OscillatorNode } | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const frequencies = selectedMood ? moodToFrequency[selectedMood as keyof typeof moodToFrequency] : null;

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

  if (!isVisible || !selectedMood || !frequencies) return null;

  const moodLabels = {
    radiant: 'Radiant Energy',
    peaceful: 'Deep Peace',
    growing: 'Focused Growth',
    grateful: 'Grateful Heart',
    centered: 'Inner Balance',
    healing: 'Healing Waves',
    gentle: 'Gentle Calm',
    reflective: 'Deep Reflection'
  };

  return (
    <Card className="p-4 bg-primary/5 border-primary/20 mt-4">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <Headphones className="h-5 w-5 text-primary" />
          <h4 className="font-medium text-foreground">
            Binaural Audio: {moodLabels[selectedMood as keyof typeof moodLabels]}
          </h4>
        </div>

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
            <label className="text-sm font-medium text-foreground mb-2 block flex items-center gap-1">
              <Volume2 className="h-4 w-4" />
              Volume: {Math.round(volume[0] * 100)}%
            </label>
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
      </div>
    </Card>
  );
};