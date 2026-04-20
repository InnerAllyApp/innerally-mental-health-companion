import { useState, useEffect, useRef } from 'react';
import { Timer } from '@/components/shared/Timer';

interface FireGazingProps {
  onComplete: () => void;
  durationSeconds?: number;
}

export const FireGazing = ({ onComplete, durationSeconds = 180 }: FireGazingProps) => {
  const [showText, setShowText] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number>(0);

  // Fade out instruction text after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => setShowText(false), 6500);
    return () => clearTimeout(timer);
  }, []);

  // Fire animation using Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d')!;
    const W = canvas.width = 400;
    const H = canvas.height = 500;

    // Particle system for fire
    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      size: number;
    }

    const particles: Particle[] = [];
    const CYCLE_MS = 5000; // 5-second breathing cycle
    const startTime = Date.now();

    function spawnParticle() {
      const elapsed = Date.now() - startTime;
      const breathPhase = (Math.sin((elapsed / CYCLE_MS) * Math.PI * 2 - Math.PI / 2) + 1) / 2;
      // breathPhase 0-1: 0 = contracted, 1 = expanded

      const spread = 40 + breathPhase * 30;
      const baseY = H * 0.75;

      particles.push({
        x: W / 2 + (Math.random() - 0.5) * spread,
        y: baseY + Math.random() * 10,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -(1.5 + Math.random() * 3 + breathPhase * 1.5),
        life: 0,
        maxLife: 40 + Math.random() * 30,
        size: 8 + Math.random() * 12 + breathPhase * 6,
      });
    }

    function draw() {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(26, 26, 26, 0.15)';
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = 'lighter';

      // Spawn particles
      for (let i = 0; i < 4; i++) spawnParticle();

      // Update and draw
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx + (Math.random() - 0.5) * 0.8;
        p.y += p.vy;
        p.vy *= 0.99;
        p.life++;
        p.size *= 0.98;

        if (p.life >= p.maxLife || p.size < 1) {
          particles.splice(i, 1);
          continue;
        }

        const progress = p.life / p.maxLife;
        const alpha = progress < 0.1 ? progress * 10 : 1 - progress;

        // Color transitions: yellow → orange → red → dark red
        let r, g, b;
        if (progress < 0.3) {
          r = 255; g = 200 + (1 - progress / 0.3) * 55; b = 50;
        } else if (progress < 0.6) {
          r = 255; g = 100 + (1 - (progress - 0.3) / 0.3) * 100; b = 30;
        } else {
          r = 200 + (1 - (progress - 0.6) / 0.4) * 55;
          g = 40 * (1 - (progress - 0.6) / 0.4);
          b = 20;
        }

        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha * 0.9})`);
        gradient.addColorStop(0.4, `rgba(${r}, ${g * 0.6}, ${b}, ${alpha * 0.5})`);
        gradient.addColorStop(1, `rgba(${r * 0.5}, 0, 0, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle glow at base
      const elapsed = Date.now() - startTime;
      const breathPhase = (Math.sin((elapsed / CYCLE_MS) * Math.PI * 2 - Math.PI / 2) + 1) / 2;
      const glowSize = 80 + breathPhase * 40;
      const baseGlow = ctx.createRadialGradient(W / 2, H * 0.75, 0, W / 2, H * 0.75, glowSize);
      baseGlow.addColorStop(0, 'rgba(255, 150, 50, 0.3)');
      baseGlow.addColorStop(0.5, 'rgba(255, 80, 20, 0.1)');
      baseGlow.addColorStop(1, 'rgba(200, 30, 0, 0)');
      ctx.fillStyle = baseGlow;
      ctx.fillRect(0, 0, W, H);

      animFrameRef.current = requestAnimationFrame(draw);
    }

    animFrameRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Ambient fire crackling audio (Web Audio API)
  useEffect(() => {
    let running = true;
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

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    return () => {
      running = false;
      source.stop();
      ctx.close();
    };
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center" style={{ backgroundColor: '#1a1a1a' }}>
      {/* Timer - subtle corner placement */}
      <div className="absolute top-6 right-6 z-10">
        <Timer durationSeconds={durationSeconds} onComplete={onComplete} className="text-white/40" />
      </div>

      {/* Fire canvas */}
      <canvas
        ref={canvasRef}
        className="w-full max-w-md"
        style={{ height: '60vh', objectFit: 'contain' }}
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
