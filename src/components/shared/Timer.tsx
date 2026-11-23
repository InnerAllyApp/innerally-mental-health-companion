import { useState, useEffect, useCallback, useRef } from 'react';

interface TimerProps {
  durationSeconds: number;
  onComplete: () => void;
  /** When true, the countdown holds its current value. */
  paused?: boolean;
}

/**
 * Internal pacing only: counts down and calls `onComplete`, but renders nothing.
 * Showing a countdown is a time signal (copy rule 5, risk R7), so S.N. decided on 2026-11-20
 * that Anchor and Engage don't show one.
 */
export const Timer = ({ durationSeconds, onComplete, paused = false }: TimerProps) => {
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

  return null;
};
