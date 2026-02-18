import { useState, useEffect, useRef, useCallback } from 'react';
import { Timer } from '@/components/shared/Timer';
import { Button } from '@/components/ui/button';
import { useSession } from '@/contexts/SessionContext';

interface LayeredSoundscapeSootheProps {
  onComplete: () => void;
  durationSeconds?: number;
}

type SoundLayer = 'rain' | 'thunder' | 'wind' | 'birds';

export const LayeredSoundscapeSoothe = ({ onComplete, durationSeconds = 720 }: LayeredSoundscapeSootheProps) => {
  const [elapsed, setElapsed] = useState(0);
  const [activeChoice, setActiveChoice] = useState<number | null>(null);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [activeLayers, setActiveLayers] = useState<Set<SoundLayer>>(new Set());
  const { addEngageChoice } = useSession();
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodesRef = useRef<Record<string, GainNode>>({});
  const sourcesRef = useRef<Record<string, AudioBufferSourceNode>>({});
  const elapsedRef = useRef(0);

  // Initialize Web Audio API with procedural sounds
  useEffect(() => {
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;

    // Create procedural rain sound (filtered noise)
    const createNoise = (duration: number) => {
      const buffer = ctx.createBuffer(2, ctx.sampleRate * duration, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        for (let i = 0; i < data.length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      return buffer;
    };

    const noiseBuffer = createNoise(4);

    // Rain layer - filtered white noise
    const rainSource = ctx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'highpass';
    rainFilter.frequency.value = 2000;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rainSource.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(ctx.destination);
    rainSource.start();
    gainNodesRef.current.rain = rainGain;
    sourcesRef.current.rain = rainSource;

    // Thunder layer - low rumble from brown noise
    const thunderSource = ctx.createBufferSource();
    thunderSource.buffer = noiseBuffer;
    thunderSource.loop = true;
    const thunderFilter = ctx.createBiquadFilter();
    thunderFilter.type = 'lowpass';
    thunderFilter.frequency.value = 150;
    const thunderGain = ctx.createGain();
    thunderGain.gain.value = 0;
    thunderSource.connect(thunderFilter);
    thunderFilter.connect(thunderGain);
    thunderGain.connect(ctx.destination);
    thunderSource.start();
    gainNodesRef.current.thunder = thunderGain;
    sourcesRef.current.thunder = thunderSource;

    // Wind layer - band-filtered noise with modulation
    const windSource = ctx.createBufferSource();
    windSource.buffer = noiseBuffer;
    windSource.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 400;
    windFilter.Q.value = 2;
    const windGain = ctx.createGain();
    windGain.gain.value = 0;
    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(ctx.destination);
    windSource.start();
    gainNodesRef.current.wind = windGain;
    sourcesRef.current.wind = windSource;

    // Birds layer - periodic sine chirps
    const birdsGain = ctx.createGain();
    birdsGain.gain.value = 0;
    birdsGain.connect(ctx.destination);
    gainNodesRef.current.birds = birdsGain;

    // Bird chirp generator
    const chirpInterval = setInterval(() => {
      if (gainNodesRef.current.birds.gain.value < 0.01) return;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const baseFreq = 2000 + Math.random() * 2000;
      osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.3, ctx.currentTime + 0.05);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, ctx.currentTime + 0.1);
      const chirpGain = ctx.createGain();
      chirpGain.gain.setValueAtTime(0, ctx.currentTime);
      chirpGain.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 0.02);
      chirpGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.12);
      osc.connect(chirpGain);
      chirpGain.connect(birdsGain);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    }, 800 + Math.random() * 2000);

    return () => {
      clearInterval(chirpInterval);
      Object.values(sourcesRef.current).forEach(s => { try { s.stop(); } catch {} });
      ctx.close();
    };
  }, []);

  // Smooth volume transitions
  const fadeLayer = useCallback((layer: string, targetVolume: number, durationSec = 2) => {
    const gain = gainNodesRef.current[layer];
    if (!gain || !audioCtxRef.current) return;
    gain.gain.cancelScheduledValues(audioCtxRef.current.currentTime);
    gain.gain.linearRampToValueAtTime(targetVolume, audioCtxRef.current.currentTime + durationSec);
  }, []);

  // Timeline-based layer management
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(prev => {
        const next = prev + 1;
        elapsedRef.current = next;
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-layering based on timeline
  useEffect(() => {
    const minute = elapsed / 60;

    // 0-2 min: Rain fades in
    if (elapsed === 1) {
      fadeLayer('rain', 0.12, 3);
      setActiveLayers(prev => new Set([...prev, 'rain']));
    }

    // 2-4 min: Thunder fades in
    if (elapsed === 120) {
      fadeLayer('thunder', 0.15, 3);
      setActiveLayers(prev => new Set([...prev, 'thunder']));
    }

    // 4 min: Choice point 1 - wind
    if (elapsed === 240 && !choices['add_wind']) {
      setActiveChoice(1);
    }

    // 5-7 min: Birds auto-layer
    if (elapsed === 300) {
      fadeLayer('birds', 0.08, 3);
      setActiveLayers(prev => new Set([...prev, 'birds']));
    }

    // 8 min: Choice point 2 - thunder intensity
    if (elapsed === 480 && !choices['thunder_intensity']) {
      setActiveChoice(2);
    }
  }, [elapsed, fadeLayer, choices]);

  const handleChoice1 = (addWind: boolean) => {
    const choice = addWind ? 'yes' : 'no';
    setChoices(prev => ({ ...prev, add_wind: choice }));
    addEngageChoice({ minute: 4, prompt: 'add_wind', choice });
    setActiveChoice(null);

    if (addWind) {
      fadeLayer('wind', 0.1, 3);
      setActiveLayers(prev => new Set([...prev, 'wind']));
    }
  };

  const handleChoice2 = (intensity: 'too_intense' | 'just_right' | 'too_quiet') => {
    setChoices(prev => ({ ...prev, thunder_intensity: intensity }));
    addEngageChoice({ minute: 8, prompt: 'thunder_intensity', choice: intensity });
    setActiveChoice(null);

    if (intensity === 'too_intense') {
      fadeLayer('thunder', 0.04, 2);
    } else if (intensity === 'too_quiet') {
      fadeLayer('thunder', 0.25, 2);
    }
    // 'just_right' — no change
  };

  const currentMinute = Math.floor(elapsed / 60);
  const progress = Math.min((elapsed / durationSeconds) * 100, 100);

  return (
    <div className="fixed inset-0 flex flex-col" style={{ backgroundColor: '#0f1729' }}>
      {/* Timer */}
      <div className="absolute top-6 right-6 z-20">
        <Timer durationSeconds={durationSeconds} onComplete={onComplete} className="text-white/40" />
      </div>

      {/* Visual scene */}
      <div className="flex-1 relative overflow-hidden">
        {/* Rain animation */}
        {activeLayers.has('rain') && (
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 60 }).map((_, i) => (
              <div
                key={`rain-${i}`}
                className="absolute bg-blue-300/20 rounded-full animate-rain-drop"
                style={{
                  left: `${Math.random() * 100}%`,
                  width: '1px',
                  height: `${10 + Math.random() * 20}px`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${0.5 + Math.random() * 0.5}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* Lightning flash */}
        {activeLayers.has('thunder') && (
          <div className="absolute inset-0 pointer-events-none animate-lightning" />
        )}

        {/* Wind visual */}
        {activeLayers.has('wind') && (
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={`wind-${i}`}
                className="absolute h-px bg-gradient-to-r from-transparent via-white/10 to-transparent animate-wind-streak"
                style={{
                  top: `${20 + Math.random() * 60}%`,
                  width: `${100 + Math.random() * 200}px`,
                  animationDelay: `${Math.random() * 3}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* Bird silhouettes */}
        {activeLayers.has('birds') && (
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={`bird-${i}`}
                className="absolute text-white/10 animate-bird-fly text-2xl"
                style={{
                  top: `${10 + Math.random() * 30}%`,
                  animationDelay: `${i * 4}s`,
                  animationDuration: `${8 + Math.random() * 4}s`,
                }}
              >
                🕊
              </div>
            ))}
          </div>
        )}

        {/* Centered scene description */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white/30 text-sm">
            {currentMinute < 2 && 'Listen to the rain...'}
            {currentMinute >= 2 && currentMinute < 4 && 'Thunder joins the rain...'}
            {currentMinute >= 5 && currentMinute < 8 && 'The soundscape builds...'}
            {currentMinute >= 9 && 'Let it all wash over you...'}
          </div>
        </div>
      </div>

      {/* Choice overlays */}
      {activeChoice === 1 && (
        <div className="absolute inset-0 flex items-center justify-center z-30 bg-black/50">
          <div className="bg-card rounded-2xl p-6 max-w-sm mx-4 text-center shadow-xl">
            <p className="text-foreground font-medium mb-4">Add wind in trees?</p>
            <div className="flex gap-3">
              <Button onClick={() => handleChoice1(true)} className="flex-1">Yes</Button>
              <Button onClick={() => handleChoice1(false)} variant="outline" className="flex-1">No, skip</Button>
            </div>
          </div>
        </div>
      )}

      {activeChoice === 2 && (
        <div className="absolute inset-0 flex items-center justify-center z-30 bg-black/50">
          <div className="bg-card rounded-2xl p-6 max-w-sm mx-4 text-center shadow-xl">
            <p className="text-foreground font-medium mb-4">This thunder feels...</p>
            <div className="flex flex-col gap-2">
              <Button onClick={() => handleChoice2('too_intense')} variant="outline">Too intense</Button>
              <Button onClick={() => handleChoice2('just_right')}>Just right</Button>
              <Button onClick={() => handleChoice2('too_quiet')} variant="outline">Too quiet</Button>
            </div>
          </div>
        </div>
      )}

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
        <div className="h-full bg-primary/50 transition-all duration-1000" style={{ width: `${progress}%` }} />
      </div>

      {/* Active layers indicator */}
      <div className="absolute bottom-4 left-4 flex gap-2">
        {Array.from(activeLayers).map(layer => (
          <span key={layer} className="text-xs text-white/30 bg-white/5 px-2 py-1 rounded-full capitalize">
            {layer}
          </span>
        ))}
      </div>
    </div>
  );
};
