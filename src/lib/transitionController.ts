import type { NavigateFunction } from 'react-router-dom';
import gsap from 'gsap';
import { EASE, DURATION, getPerfScaledDuration, isMotionReduced } from './motion';
import { getActivePerfTier } from './perf';
import type { TransitionKind } from '../store/useUI';

interface TransitionHandlers {
  runExit: (kind: TransitionKind, direction: 1 | -1) => Promise<void>;
  getCurrentPath: () => string;
}

let activeHandlers: TransitionHandlers | null = null;
let pendingNavTimeout: number | null = null;

export function registerTransitionHandlers(handlers: TransitionHandlers): () => void {
  activeHandlers = handlers;
  return () => {
    if (activeHandlers === handlers) {
      activeHandlers = null;
    }
  };
}

export function navigateWithTransition(
  to: string,
  navigate: NavigateFunction,
  options?: { kind?: TransitionKind; direction?: 1 | -1 },
): void {
  const kind = options?.kind ?? 'curtain';
  const direction = options?.direction ?? 1;

  if (!activeHandlers || isMotionReduced() || getActivePerfTier() === 'lite') {
    navigate(to);
    return;
  }

  const targetPath = to.split('#')[0].split('?')[0];
  const currentPath = activeHandlers.getCurrentPath();
  if (targetPath === currentPath) {
    navigate(to);
    return;
  }

  let finished = false;
  const finishNav = () => {
    if (finished) return;
    finished = true;
    if (pendingNavTimeout !== null) {
      window.clearTimeout(pendingNavTimeout);
      pendingNavTimeout = null;
    }
    navigate(to);
  };

  // 1.5s hard safety timeout so navigation can never hang
  pendingNavTimeout = window.setTimeout(finishNav, 1500);

  activeHandlers
    .runExit(kind, direction)
    .then(finishNav)
    .catch(finishNav);
}

export function animateCurtainRevealOut(curtainEl: HTMLElement | null): void {
  const tier = getActivePerfTier();
  if (!curtainEl || isMotionReduced() || tier === 'lite') {
    if (curtainEl) {
      gsap.set(curtainEl, { scaleY: 0, pointerEvents: 'none', opacity: 0 });
    }
    return;
  }
  gsap.fromTo(
    curtainEl,
    { scaleY: 1, opacity: 1, transformOrigin: 'top center' },
    {
      scaleY: 0,
      duration: getPerfScaledDuration(DURATION.pageCurtain, tier),
      ease: EASE.transition,
      force3D: true,
      pointerEvents: 'none',
      onComplete: () => {
        gsap.set(curtainEl, { opacity: 0, clearProps: 'willChange' });
      },
    },
  );
}
