import { useSettings, type PerfMode, type PerfTier } from '../store/useSettings';

export type { PerfTier, PerfMode };

interface NavigatorPerfHints extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
}

let cachedAutoTier: PerfTier = 'full';
let steppedUpOnceThisSession = false;
let probeStarted = false;
let monitorCleanup: (() => void) | null = null;
const listeners = new Set<(tier: PerfTier) => void>();

export function classifyDeviceHardware(): PerfTier {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'full';
  }

  const reducePref = useSettings.getState().reduceMotionOverride === 'reduce';
  const systemReduce = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  if (reducePref || systemReduce) {
    return 'lite';
  }

  const nav = navigator as NavigatorPerfHints;
  const mem = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8;
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 8;
  const saveData = Boolean(nav.connection?.saveData);
  const netType = nav.connection?.effectiveType ?? '4g';
  const slowNet = netType === 'slow-2g' || netType === '2g' || netType === '3g';

  if (saveData || mem <= 2) {
    return 'lite';
  }
  if (mem <= 4 || cores <= 4 || slowNet) {
    return 'balanced';
  }
  return 'full';
}

export function getActivePerfTier(): PerfTier {
  const { perfMode, autoPerfTier, reduceMotionOverride } = useSettings.getState();
  if (
    reduceMotionOverride === 'reduce' ||
    (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  ) {
    return 'lite';
  }
  if (perfMode !== 'auto') {
    return perfMode;
  }
  return autoPerfTier ?? cachedAutoTier;
}

export function syncHtmlPerfAttribute(): PerfTier {
  const tier = getActivePerfTier();
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.perf = tier;
  }
  listeners.forEach((cb) => cb(tier));
  return tier;
}

export function subscribePerfTier(cb: (tier: PerfTier) => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function stepDownPerfTier(current: PerfTier): PerfTier {
  if (current === 'full') return 'balanced';
  return 'lite';
}

export function canAllowStepUp(): boolean {
  if (steppedUpOnceThisSession) return false;
  steppedUpOnceThisSession = true;
  return true;
}

export function initPerfEngine(): () => void {
  if (typeof window === 'undefined') return () => {};

  const initialHardwareTier = classifyDeviceHardware();
  const savedAuto = useSettings.getState().autoPerfTier;
  cachedAutoTier = savedAuto ?? initialHardwareTier;
  syncHtmlPerfAttribute();

  // 600ms startup FPS probe when in auto mode
  if (!probeStarted && useSettings.getState().perfMode === 'auto') {
    probeStarted = true;
    const probeStart = performance.now();
    let frameCount = 0;
    let probeRaf = 0;

    const sampleProbe = (now: number) => {
      if (document.hidden) {
        probeRaf = window.requestAnimationFrame(sampleProbe);
        return;
      }
      frameCount += 1;
      const elapsed = now - probeStart;
      if (elapsed < 600) {
        probeRaf = window.requestAnimationFrame(sampleProbe);
        return;
      }
      const avgFrameMs = elapsed / Math.max(1, frameCount);
      // < 55fps on a 60Hz+ screen => > 18.2ms avg frame time
      let detected = cachedAutoTier;
      if (avgFrameMs > 28) {
        detected = 'lite';
      } else if (avgFrameMs > 18.2 && detected === 'full') {
        detected = 'balanced';
      }
      if (detected !== cachedAutoTier) {
        cachedAutoTier = detected;
        useSettings.getState().setAutoPerfTier(detected);
        syncHtmlPerfAttribute();
      }
    };

    probeRaf = window.requestAnimationFrame(sampleProbe);
    // Cleanup if unmounted immediately
    setTimeout(() => window.cancelAnimationFrame(probeRaf), 1200);
  }

  // Runtime monitor: step down 1 tier if 20 consecutive frames exceed 1.6x budget (~26.7ms)
  if (!monitorCleanup) {
    let monitorRaf = 0;
    let lastNow = performance.now();
    let slowStreak = 0;

    const tick = (now: number) => {
      const dt = now - lastNow;
      lastNow = now;

      if (!document.hidden && useSettings.getState().perfMode === 'auto' && dt < 250) {
        if (dt > 26.7) {
          slowStreak += 1;
          if (slowStreak >= 20) {
            slowStreak = 0;
            const cur = getActivePerfTier();
            const next = stepDownPerfTier(cur);
            if (next !== cur) {
              cachedAutoTier = next;
              useSettings.getState().setAutoPerfTier(next);
              syncHtmlPerfAttribute();
            }
          }
        } else {
          slowStreak = 0;
        }
      } else {
        slowStreak = 0;
      }

      monitorRaf = window.requestAnimationFrame(tick);
    };

    monitorRaf = window.requestAnimationFrame(tick);
    monitorCleanup = () => {
      window.cancelAnimationFrame(monitorRaf);
      monitorCleanup = null;
    };
  }

  return () => {
    monitorCleanup?.();
  };
}
