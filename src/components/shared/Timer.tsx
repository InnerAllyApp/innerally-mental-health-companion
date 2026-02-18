import { useState, useEffect, useCallback, useRef } from 'react';

interface TimerProps {
  durationSeconds: number;
  onComplete: () => void;
  className?: string;
}

export const Timer = ({ durationSeconds, onComplete, className = '' }: TimerProps) => {
  const [remaining, setRemaining] = useState(durationSeconds);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (remaining <= 0) {
      onCompleteRef.current();
      return;
    }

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
  }, [remaining]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return (
    <div className={`text-sm font-mono opacity-60 ${className}`}>
      {minutes}:{seconds.toString().padStart(2, '0')}
    </div>
  );
};
