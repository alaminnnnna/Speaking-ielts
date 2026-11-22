import { useEffect, useState } from 'react';

export interface ViewportState {
  mounted: boolean;
  isDesktop: boolean;
  isCoarsePointer: boolean;
}

const DESKTOP_MQ = '(min-width: 1024px)';
const COARSE_MQ = '(pointer: coarse)';

export function useViewport(): ViewportState {
  const [state, setState] = useState<ViewportState>(() => {
    if (typeof window === 'undefined') {
      return { mounted: false, isDesktop: true, isCoarsePointer: false };
    }
    return {
      mounted: true,
      isDesktop: window.matchMedia(DESKTOP_MQ).matches,
      isCoarsePointer: window.matchMedia(COARSE_MQ).matches,
    };
  });

  useEffect(() => {
    const desktopMq = window.matchMedia(DESKTOP_MQ);
    const coarseMq = window.matchMedia(COARSE_MQ);

    const sync = () => {
      setState({
        mounted: true,
        isDesktop: desktopMq.matches,
        isCoarsePointer: coarseMq.matches,
      });
    };

    sync();
    desktopMq.addEventListener('change', sync);
    coarseMq.addEventListener('change', sync);

    return () => {
      desktopMq.removeEventListener('change', sync);
      coarseMq.removeEventListener('change', sync);
    };
  }, []);

  return state;
}
