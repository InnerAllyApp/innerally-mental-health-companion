import { useState, useEffect, useRef, useCallback } from 'react';
import { Timer } from '@/components/shared/Timer';
import { Button } from '@/components/ui/button';
import { RiveAnimation } from '@/components/shared/RiveAnimation';
import { PauseToggle } from '@/components/shared/PauseToggle';
import { PausedNotice } from '@/components/shared/PausedNotice';
import { StepAway } from '@/components/shared/StepAway';
import { CORNER_TOP } from '@/components/shared/cornerControl';
import { useAudioFreeze } from '@/hooks/useAudioFreeze';
import { useSession } from '@/contexts/SessionContext';

// Path to the Rive scene animation. Currently a downloaded sample; swap for the real
// soundscape scene .riv (exported from the Rive editor) when ready — no code change needed.
const SCENE_RIV_SRC = '/rive/sample.riv';

interface LayeredSoundscapeSootheProps {
  onComplete: () => void;
  durationSeconds?: number;
}

type SoundLayer = 'rain' | 'thunder' | 'wind' | 'birds';

export const LayeredSoundscapeSoothe = ({ onComplete, durationSeconds = 720 }: LayeredSoundscapeSootheProps) => {
  const [elapsed, setElapsed] = useState(0);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [stepAwayOpen, setStepAwayOpen] = useState(false);
  const [windEnabled, setWindEnabled] = useState(false);
  const [thunderIntensity, setThunderIntensity] = useState<'too_intense' | 'just_right' | 'too_quiet'>('just_right');
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([]);
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>([]);
  const [activeLayers, setActiveLayers] = useState<Set<SoundLayer>>(new Set());
  const { addEngageChoice } = useSession();

  const thunderTargetVolume = thunderIntensity === 'too_intense'
    ? 0.04
    : thunderIntensity === 'too_quiet'
      ? 0.25
      : 0.15;

  const feelingOptions = [
    'Calm',
    'Grounded',
    'Overwhelmed',
    'Anxious',
    'Numb',
    'Sad',
    'Frustrated',
    'Hopeful',
    'Tender',
  ] as const;

  const needOptions = [
    'Safety',
    'Rest',
    'Support',
    'Comfort',
    'Clarity',
    'Connection',
    'Control',
    'Reassurance',
    'Space',
  ] as const;

  const MAX_FEELINGS = 3;
  const MAX_NEEDS = 3;

  const toggleMultiSelect = (
    current: string[],
    value: string,
    max: number,
  ) => {
    if (current.includes(value)) return current.filter(v => v !== value);
    if (current.length >= max) return current;
    return [...current, value];
  };

  const handleStart = () => {
    // Record Engage selections on the session (engage_choices).
    addEngageChoice({ minute: 0, prompt: 'add_wind', choice: windEnabled ? 'yes' : 'no' });
    addEngageChoice({ minute: 0, prompt: 'thunder_intensity', choice: thunderIntensity });
    selectedFeelings.forEach(f => addEngageChoice({ minute: 0, prompt: 'feeling', choice: f }));
    selectedNeeds.forEach(n => addEngageChoice({ minute: 0, prompt: 'need', choice: n }));

    setStarted(true);
    setElapsed(0);
    elapsedRef.current = 0;
  };
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const gainNodesRef = useRef<Record<string, GainNode>>({});
  const sourcesRef = useRef<Record<string, AudioBufferSourceNode>>({});
  const elapsedRef = useRef(0);

  // Everything holds while paused or while the step-away panel is open.
  const frozen = paused || stepAwayOpen;

  // Initialize Web Audio API with procedural sounds
  useEffect(() => {
    if (!started) return;
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;

    // Master gain: every layer passes through it, so the pause/step-away fade acts on the
    // whole soundscape without touching the per-layer timeline ramps.
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);
    masterGainRef.current = master;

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
    rainGain.connect(master);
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
    thunderGain.connect(master);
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
    windGain.connect(master);
    windSource.start();
    gainNodesRef.current.wind = windGain;
    sourcesRef.current.wind = windSource;

    // Birds layer - periodic sine chirps
    const birdsGain = ctx.createGain();
    birdsGain.gain.value = 0;
    birdsGain.connect(master);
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
      const sources = sourcesRef.current;
      Object.values(sources).forEach(s => {
        try {
          s.stop();
        } catch (e) {
          // Best-effort cleanup; ignore failures if nodes are already stopped.
        }
      });
      ctx.close();
    };
  }, [started]);

  // Smooth volume transitions
  const fadeLayer = useCallback((layer: string, targetVolume: number, durationSec = 2) => {
    const gain = gainNodesRef.current[layer];
    if (!gain || !audioCtxRef.current) return;
    gain.gain.cancelScheduledValues(audioCtxRef.current.currentTime);
    gain.gain.linearRampToValueAtTime(targetVolume, audioCtxRef.current.currentTime + durationSec);
  }, []);

  // Timeline-based layer management. Frozen holds the timeline (and thus audio auto-layering).
  useEffect(() => {
    if (!started || frozen) return;
    const interval = setInterval(() => {
      setElapsed(prev => {
        const next = prev + 1;
        elapsedRef.current = next;
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [started, frozen]);

  // Fade all sound layers out (then suspend) when frozen, and back in when continuing.
  useAudioFreeze(audioCtxRef, masterGainRef, frozen);

  // Auto-layering based on timeline
  useEffect(() => {
    if (!started) return;

    // 0-2 min: Rain fades in
    if (elapsed === 1) {
      fadeLayer('rain', 0.12, 3);
      setActiveLayers(prev => new Set([...prev, 'rain']));
    }

    // 2-4 min: Thunder fades in
    if (elapsed === 120) {
      fadeLayer('thunder', thunderTargetVolume, 3);
      setActiveLayers(prev => new Set([...prev, 'thunder']));
    }

    // Wind layer (if selected)
    if (elapsed === 240 && windEnabled) {
      fadeLayer('wind', 0.1, 3);
      setActiveLayers(prev => new Set([...prev, 'wind']));
    }

    // 5-7 min: Birds auto-layer
    if (elapsed === 300) {
      fadeLayer('birds', 0.08, 3);
      setActiveLayers(prev => new Set([...prev, 'birds']));
    }
  }, [elapsed, started, fadeLayer, thunderTargetVolume, windEnabled]);

  if (!started) {
    return (
      <div className="fixed inset-0 flex items-center justify-center px-6 pt-[calc(6rem+var(--offline-banner-h,0px))] pb-8" style={{ backgroundColor: '#0f1729' }}>
        {/* Exit is visible on the setup screen too; the top padding keeps the card clear of it
            (and of the offline banner when it's showing). */}
        <StepAway tone="onDark" onOpenChange={setStepAwayOpen} />
        <div className="bg-card rounded-2xl p-6 max-w-2xl w-full shadow-xl border border-border/50">
          <h2 className="text-xl font-semibold text-foreground mb-2">Engage: Layered Soundscape</h2>
          <p className="text-sm text-muted-foreground mb-5">
            build out the scene of your environment with elements like wind, birds and other objects. Select the desired elements and select the feeling that's associated what the emotions that arise in your body. Make the best educated guess, it doesn't have to be perfect.
          </p>

          <div className="space-y-6">
            <div>
              <p className="text-sm font-medium text-foreground mb-2">Elements</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => setWindEnabled(v => !v)}
                  variant={windEnabled ? undefined : 'outline'}
                  className="px-4"
                >
                  {windEnabled ? 'Wind: On' : 'Wind: Off'}
                </Button>
                <div className="flex items-center text-xs text-muted-foreground px-3">
                  Birds will be included automatically.
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm font-medium text-foreground mb-2">Thunder intensity</p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() => setThunderIntensity('too_intense')}
                    variant={thunderIntensity === 'too_intense' ? undefined : 'outline'}
                    className="px-4"
                  >
                    Too intense
                  </Button>
                  <Button
                    onClick={() => setThunderIntensity('just_right')}
                    variant={thunderIntensity === 'just_right' ? undefined : 'outline'}
                    className="px-4"
                  >
                    Just right
                  </Button>
                  <Button
                    onClick={() => setThunderIntensity('too_quiet')}
                    variant={thunderIntensity === 'too_quiet' ? undefined : 'outline'}
                    className="px-4"
                  >
                    Too quiet
                  </Button>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-foreground mb-2">
                Feelings (pick up to {MAX_FEELINGS})
              </p>
              <div className="flex flex-wrap gap-2">
                {feelingOptions.map(f => {
                  const selected = selectedFeelings.includes(f);
                  return (
                    <Button
                      key={f}
                      onClick={() => setSelectedFeelings(prev => toggleMultiSelect(prev, f, MAX_FEELINGS))}
                      variant={selected ? undefined : 'outline'}
                      className="px-3"
                    >
                      {f}
                    </Button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-foreground mb-2">
                Needs (pick up to {MAX_NEEDS})
              </p>
              <div className="flex flex-wrap gap-2">
                {needOptions.map(n => {
                  const selected = selectedNeeds.includes(n);
                  return (
                    <Button
                      key={n}
                      onClick={() => setSelectedNeeds(prev => toggleMultiSelect(prev, n, MAX_NEEDS))}
                      variant={selected ? undefined : 'outline'}
                      className="px-3"
                    >
                      {n}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                // If the user doesn't know what to choose, still let them start.
                setWindEnabled(false);
                setThunderIntensity('just_right');
                setSelectedFeelings(['Calm']);
                setSelectedNeeds(['Safety']);
              }}
            >
              Suggest for me
            </Button>
            <Button
              className="flex-1"
              onClick={handleStart}
              disabled={selectedFeelings.length === 0 || selectedNeeds.length === 0 || selectedFeelings.length > MAX_FEELINGS || selectedNeeds.length > MAX_NEEDS}
            >
              Start soundscape
            </Button>
          </div>

          <p className="text-xs text-muted-foreground mt-3">
            Your selected feelings/needs will show up in the Integrate step.
          </p>
        </div>
      </div>
    );
  }

  const currentMinute = Math.floor(elapsed / 60);

  return (
    <div className="fixed inset-0 flex flex-col" style={{ backgroundColor: '#0f1729' }}>
      {/* Internal pacing only: renders nothing. */}
      <Timer durationSeconds={durationSeconds} onComplete={onComplete} paused={frozen} />

      {/* Corner controls, visible from the first second. Safe zones: docs/rive-asset-contract.md */}
      <StepAway tone="onDark" onOpenChange={setStepAwayOpen} />
      <PauseToggle paused={paused} onToggle={() => setPaused(p => !p)} className={`absolute right-6 z-20 ${CORNER_TOP}`} />

      {/* Visual scene (Rive). Replaces the previous CSS rain/lightning/wind/bird simulations;
          the procedural Web Audio soundscape and timeline above are unchanged. Falls back to a
          calm static gradient for reduced-motion / load errors. */}
      <div className="flex-1 relative overflow-hidden">
        <RiveAnimation
          src={SCENE_RIV_SRC}
          paused={frozen}
          ariaLabel="A calming weather scene that builds as the soundscape layers in"
          className="absolute inset-0 w-full h-full"
          fallback={
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 40%, rgba(80,120,200,0.25), rgba(15,23,41,0) 70%)',
              }}
            />
          }
        />

        {/* Centered scene description; replaced by the paused line while paused. */}
        {paused && !stepAwayOpen ? (
          <PausedNotice />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center text-white/30 text-sm">
              {currentMinute < 2 && 'Listen to the rain...'}
              {currentMinute >= 2 && currentMinute < 4 && 'Thunder joins the rain...'}
              {currentMinute >= 5 && currentMinute < 8 && 'The soundscape builds...'}
              {currentMinute >= 9 && 'Let it all wash over you...'}
            </div>
          </div>
        )}
      </div>

      {/* Active layers indicator */}
      <div className="absolute bottom-4 left-4 flex gap-2">
        {Array.from(activeLayers).map(layer => (
          <span
            key={layer}
            className="text-xs text-white/30 bg-white/5 px-2 py-1 rounded-full capitalize"
          >
            {layer}
          </span>
        ))}
      </div>
    </div>
  );
};
