import { useState, useEffect, useRef } from 'react';
import { Timer } from '@/components/shared/Timer';
import { RiveAnimation } from '@/components/shared/RiveAnimation';
import { PauseToggle } from '@/components/shared/PauseToggle';
import { PausedNotice } from '@/components/shared/PausedNotice';
import { StepAway } from '@/components/shared/StepAway';
import { CORNER_TOP } from '@/components/shared/cornerControl';
import { useAudioFreeze } from '@/hooks/useAudioFreeze';

interface FireGazingProps {
  onComplete: () => void;
  durationSeconds?: number;
}

// Path to the Rive fire animation. Currently a downloaded sample; swap for the
// real fire .riv (exported from the Rive editor) when ready — no code change needed.
const FIRE_RIV_SRC = '/rive/sample.riv';

export const FireGazing = ({ onComplete, durationSeconds = 180 }: FireGazingProps) => {
  const [showText, setShowText] = useState(true);
  const [paused, setPaused] = useState(false);
  const [stepAwayOpen, setStepAwayOpen] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  // Everything holds while paused or while the step-away panel is open.
  const frozen = paused || stepAwayOpen;

  // Fade out instruction text after a few seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowText(false), 6500);
    return () => clearTimeout(timer);
  }, []);

  // Fade the crackling out (then suspend) when frozen, and back in when continuing.
  useAudioFreeze(audioContextRef, masterGainRef, frozen);

  // Ambient fire crackling audio (Web Audio API)
  useEffect(() => {
    const ctx = new AudioContext();
    audioContextRef.current = ctx;

    // Create brown noise for fire crackling
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = noiseBuffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5; // boost
        // Add random pops/crackles
        if (Math.random() < 0.0003) {
          data[i] += (Math.random() - 0.5) * 0.4;
        }
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    // Filter to make it sound like fire
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 800;
    filter.Q.value = 0.5;

    const gain = ctx.createGain();
    gain.gain.value = 0.15;

    // Master gain: the pause/step-away fade acts here, leaving the fire's own level alone.
    const master = ctx.createGain();
    master.gain.value = 1;
    masterGainRef.current = master;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    master.connect(ctx.destination);
    source.start();

    return () => {
      source.stop();
      ctx.close();
    };
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center" style={{ backgroundColor: '#1a1a1a' }}>
      {/* Internal pacing only: renders nothing. */}
      <Timer durationSeconds={durationSeconds} onComplete={onComplete} paused={frozen} />

      {/* Corner controls, visible from the first second. Safe zones: docs/rive-asset-contract.md */}
      <StepAway tone="onDark" onOpenChange={setStepAwayOpen} />
      <PauseToggle paused={paused} onToggle={() => setPaused(p => !p)} className={`absolute right-6 z-20 ${CORNER_TOP}`} />

      {paused && !stepAwayOpen && <PausedNotice />}

      {/* Fire animation (Rive). Falls back to a soft static glow for reduced-motion / load errors. */}
      <RiveAnimation
        src={FIRE_RIV_SRC}
        paused={frozen}
        ariaLabel="A glowing fire to gaze at while you breathe"
        className="w-full max-w-md h-[60vh]"
        fallback={
          <div
            className="w-full max-w-md mx-auto rounded-full"
            style={{
              height: '60vh',
              background:
                'radial-gradient(circle at 50% 70%, rgba(255,150,50,0.35), rgba(200,30,0,0.08) 55%, transparent 75%)',
            }}
          />
        }
      />

      {/* Instruction text - fades out */}
      <div className={`absolute bottom-20 text-center transition-opacity duration-1000 ${showText ? 'opacity-100' : 'opacity-0'}`}>
        <p className="text-white/80 text-lg font-light tracking-wide px-6">
          Focus in watching a glowing fire. Do your best to sync your breathe with the movement of the glimering lights from the fire.
        </p>
      </div>
    </div>
  );
};
