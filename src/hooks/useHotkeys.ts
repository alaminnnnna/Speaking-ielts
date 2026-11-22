import { useEffect } from 'react';

export function useHotkeys(
  handler: (e: KeyboardEvent) => void,
  deps: unknown[] = [],
) {
  useEffect(() => {
    const listener = (e: KeyboardEvent) => handler(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
