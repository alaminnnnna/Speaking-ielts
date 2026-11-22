import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { CustomEase } from 'gsap/CustomEase';
import { Flip } from 'gsap/Flip';
import { Observer } from 'gsap/Observer';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { useSettings } from '../store/useSettings';

gsap.registerPlugin(
  useGSAP,
  CustomEase,
  ScrollTrigger,
  Flip,
  Observer,
  ScrollToPlugin,
  SplitText,
);

CustomEase.create('royal', '0.16, 1, 0.3, 1');

export { gsap, useGSAP, ScrollTrigger, Flip, Observer, ScrollToPlugin, SplitText, CustomEase };

export const EASE = {
  royal: 'royal',
  transition: 'expo.inOut',
  ui: 'power3.out',
  loop: 'power2.inOut',
} as const;

export const DURATION = {
  micro: 0.28,
  ui: 0.55,
  section: 1.0,
  pageCurtain: 0.65,
  sibling: 0.45,
} as const;

export const STAGGER = {
  tight: 0.06,
  soft: 0.085,
} as const;

export function isMotionReduced(): boolean {
  if (typeof window === 'undefined') return false;
  const override = useSettings.getState().reduceMotionOverride;
  if (override === 'reduce') return true;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export function supportsHoverPointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return (
    window.matchMedia('(hover: hover)').matches &&
    window.matchMedia('(pointer: fine)').matches
  );
}

let lenisInstance: Lenis | null = null;
let lenisTickerCallback: ((time: number) => void) | null = null;

export function initLenis(): Lenis | null {
  if (typeof window === 'undefined' || isMotionReduced()) {
    destroyLenis();
    return null;
  }
  if (lenisInstance) return lenisInstance;

  const lenis = new Lenis({
    duration: 1.1,
    easing: (t) => 1 - Math.pow(1 - t, 4),
    smoothWheel: true,
    syncTouch: false,
    touchMultiplier: 1.15,
    prevent: (node) => Boolean(node.closest('[data-lenis-prevent]')),
  });

  lenis.on('scroll', ScrollTrigger.update);

  lenisTickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(lenisTickerCallback);
  gsap.ticker.lagSmoothing(0);

  lenisInstance = lenis;
  return lenis;
}

export function destroyLenis(): void {
  if (lenisTickerCallback) {
    gsap.ticker.remove(lenisTickerCallback);
    lenisTickerCallback = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

// Recording perf guard: pause ambient decorative animations while mic is recording
let recordingPaused = false;
export function setRecordingMotionPaused(active: boolean): void {
  recordingPaused = active;
  if (typeof document !== 'undefined') {
    document.body.classList.toggle('recording-active', active);
  }
}
export function isRecordingMotionPaused(): boolean {
  return recordingPaused;
}

// Shared GSAP Flip handoff state between Topic Grid cards and Topic Page header
let pendingFlipState: ReturnType<typeof Flip.getState> | null = null;

export function captureFlipTarget(selectorOrEl: string | Element | null): void {
  if (!selectorOrEl || isMotionReduced()) return;
  try {
    pendingFlipState = Flip.getState(selectorOrEl);
  } catch {
    pendingFlipState = null;
  }
}

export function consumeFlipTransition(targetSelector: string): boolean {
  if (!pendingFlipState || isMotionReduced()) {
    pendingFlipState = null;
    return false;
  }
  const state = pendingFlipState;
  pendingFlipState = null;
  try {
    const target = document.querySelector(targetSelector);
    if (!target) return false;
    Flip.from(state, {
      targets: target,
      duration: 0.72,
      ease: EASE.royal,
      absolute: false,
      simple: true,
    });
    return true;
  } catch {
    return false;
  }
}

export function revealLines(
  target: Element | null,
  options?: { delay?: number; duration?: number; stagger?: number },
): () => void {
  if (!target) return () => {};
  if (isMotionReduced()) {
    gsap.fromTo(target, { opacity: 0 }, { opacity: 1, duration: 0.2, clearProps: 'opacity' });
    return () => {};
  }

  try {
    const split = SplitText.create(target, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
    });
    const tween = gsap.from(split.lines, {
      yPercent: 110,
      opacity: 0.12,
      duration: options?.duration ?? 0.95,
      stagger: options?.stagger ?? STAGGER.soft,
      delay: options?.delay ?? 0,
      ease: EASE.royal,
      clearProps: 'transform,opacity',
    });
    return () => {
      tween.kill();
      split.revert();
    };
  } catch {
    gsap.fromTo(
      target,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.75, ease: EASE.royal, clearProps: 'transform,opacity' },
    );
    return () => {};
  }
}

export function drawUnderline(target: Element | null, delay = 0.25): void {
  if (!target) return;
  if (isMotionReduced()) {
    gsap.set(target, { scaleX: 1, opacity: 1 });
    return;
  }
  gsap.fromTo(
    target,
    { scaleX: 0, transformOrigin: 'left center' },
    { scaleX: 1, duration: 0.85, delay, ease: EASE.royal },
  );
}

export function sweepHighlight(
  highlightEl: Element | null,
  wordEl?: Element | null,
): void {
  if (!highlightEl) return;
  if (isMotionReduced()) {
    gsap.fromTo(highlightEl, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    return;
  }
  gsap.fromTo(
    highlightEl,
    { clipPath: 'inset(0 100% 0 0)' },
    {
      clipPath: 'inset(0 0% 0 0)',
      duration: 0.9,
      ease: EASE.royal,
      clearProps: 'clipPath',
    },
  );
  if (wordEl) {
    gsap.fromTo(
      wordEl,
      { yPercent: 36, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.65,
        delay: 0.14,
        ease: EASE.royal,
        clearProps: 'transform,opacity',
      },
    );
  }
}

export function setupMagneticElement(
  el: HTMLElement | null,
  strength: number = 0.22,
): () => void {
  if (!el || isMotionReduced() || !supportsHoverPointer()) return () => {};
  const clampedStrength = Math.min(0.25, Math.max(0.05, strength));
  const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: EASE.ui });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: EASE.ui });

  const onMove = (e: PointerEvent) => {
    if (recordingPaused) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * clampedStrength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * clampedStrength;
    xTo(dx);
    yTo(dy);
  };

  const onLeave = () => {
    xTo(0);
    yTo(0);
  };

  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerleave', onLeave);
  return () => {
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerleave', onLeave);
    gsap.set(el, { x: 0, y: 0 });
  };
}

export function setupScrollBatches(container: Element | null, selector = '[data-reveal]'): () => void {
  if (!container) return () => {};
  const nodes = Array.from(container.querySelectorAll<HTMLElement>(selector));
  if (!nodes.length) return () => {};

  if (isMotionReduced()) {
    gsap.set(nodes, { opacity: 1, y: 0, clearProps: 'all' });
    return () => {};
  }

  gsap.set(nodes, { opacity: 0, y: 18 });
  const triggers = ScrollTrigger.batch(nodes, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.72,
        stagger: STAGGER.tight,
        ease: EASE.royal,
        clearProps: 'transform,opacity',
      });
    },
  });

  return () => {
    triggers.forEach((t) => t.kill());
  };
}
