import { useCallback, useEffect } from 'react';
import {
  preloadTickAudio,
  triggerHapticPulse,
  type HapticKind,
} from '../lib/haptics';
import { useSettings } from '../store/useSettings';
import { useReducedMotion } from './useReducedMotion';

export function useHaptics() {
  const hapticsEnabled = useSettings((s) => s.hapticsEnabled);
  const hapticsStrength = useSettings((s) => s.hapticsStrength);
  const soundTicksEnabled = useSettings((s) => s.soundTicksEnabled);
  const reducedMotion = useReducedMotion();

  const trigger = useCallback(
    (kind: HapticKind = 'tap', target?: HTMLElement | null) => {
      return triggerHapticPulse(
        kind,
        {
          enabled: hapticsEnabled,
          strength: hapticsStrength,
          soundTicks: soundTicksEnabled,
          reducedMotion,
        },
        { target },
      );
    },
    [hapticsEnabled, hapticsStrength, soundTicksEnabled, reducedMotion],
  );

  return {
    trigger,
    enabled: hapticsEnabled,
    strength: hapticsStrength,
    soundTicks: soundTicksEnabled,
  };
}

const VALID_KINDS = new Set<HapticKind>([
  'tap',
  'select',
  'success',
  'warning',
  'error',
  'recordStart',
  'recordStop',
  'navSnap',
  'swipeCommit',
  'sliderTick',
]);

export function useGlobalHapticsDelegation(): void {
  const { trigger, soundTicks } = useHaptics();

  useEffect(() => {
    if (soundTicks) {
      preloadTickAudio();
    }
  }, [soundTicks]);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    let pointerDownPos: { x: number; y: number } | null = null;

    const onPointerDown = (e: PointerEvent) => {
      if (!e.isTrusted) return;
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onClick = (e: MouseEvent) => {
      if (!e.isTrusted) return;
      // Ignore accidental release after dragging/scrolling > 12px
      if (pointerDownPos) {
        const dx = Math.abs(e.clientX - pointerDownPos.x);
        const dy = Math.abs(e.clientY - pointerDownPos.y);
        pointerDownPos = null;
        if (dx > 12 || dy > 12) return;
      }

      const rawTarget = e.target instanceof Element ? e.target : null;
      const interactive = rawTarget?.closest<HTMLElement>(
        '[data-haptic], button, a[href], [role="tab"], [role="button"], summary',
      );
      if (!interactive) return;
      if (interactive.hasAttribute('disabled') || interactive.getAttribute('aria-disabled') === 'true') {
        return;
      }
      if (interactive.dataset.hapticSkip === 'true') return;

      const attr = interactive.dataset.haptic as HapticKind | undefined;
      const kind: HapticKind = attr && VALID_KINDS.has(attr) ? attr : 'tap';
      trigger(kind, interactive);
    };

    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('click', onClick, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('click', onClick);
    };
  }, [trigger]);
}
