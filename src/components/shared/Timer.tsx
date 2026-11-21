import { useState, useEffect, useCallback, useRef } from 'react';

interface TimerProps {
  durationSeconds: number;
  onComplete: () => void;
  className?: string;
  /** When true, the countdown holds its current value. */
  paused?: boolean;
}

export const Timer = ({ durationSeconds, onComplete, className = '', paused = false }: TimerProps) => {
  const [remaining, setRemaining] = useState(durationSeconds);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (remaining <= 0) {
      onCompleteRef.current();
      return;
    }

    // Hold the countdown while paused; resumes from the same `remaining` value.
    if (paused) return;

    const interval = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimeout(() => onCompleteRef.current(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [remaining, paused]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return (
    <div className={`text-sm font-mono opacity-60 ${className}`}>
      {minutes}:{seconds.toString().padStart(2, '0')}
    </div>
  );
};
