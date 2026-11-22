import { useCallback, useEffect, useRef, useState } from 'react';

export function useTimer(initialSeconds: number, onComplete?: () => void) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    setSecondsLeft(initialSeconds);
    setRunning(false);
    completedRef.current = false;
  }, [initialSeconds]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          if (!completedRef.current) {
            completedRef.current = true;
            onCompleteRef.current?.();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const start = useCallback(() => {
    if (secondsLeft <= 0) {
      setSecondsLeft(initialSeconds);
      completedRef.current = false;
    }
    setRunning(true);
  }, [initialSeconds, secondsLeft]);

  const pause = useCallback(() => setRunning(false), []);

  const reset = useCallback(
    (nextSeconds = initialSeconds) => {
      setRunning(false);
      setSecondsLeft(nextSeconds);
      completedRef.current = false;
    },
    [initialSeconds],
  );

  const progress = initialSeconds > 0 ? (initialSeconds - secondsLeft) / initialSeconds : 1;

  return {
    secondsLeft,
    running,
    progress,
    done: secondsLeft === 0,
    start,
    pause,
    reset,
  };
}
