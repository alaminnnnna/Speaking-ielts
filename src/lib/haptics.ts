import gsap from 'gsap';

export type HapticKind =
  | 'tap'
  | 'select'
  | 'success'
  | 'warning'
  | 'error'
  | 'recordStart'
  | 'recordStop'
  | 'navSnap'
  | 'swipeCommit'
  | 'sliderTick';

export type HapticStrength = 'light' | 'medium';

export interface HapticConfig {
  enabled: boolean;
  strength: HapticStrength;
  soundTicks: boolean;
  reducedMotion: boolean;
}

const BASE_PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 8,
  select: 12,
  success: [10, 40, 18],
  warning: [20, 50, 20],
  error: [30, 40, 30],
  recordStart: 18,
  recordStop: [12, 30, 12],
  navSnap: 10,
  swipeCommit: 14,
  sliderTick: 4,
};

const LIGHT_PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 6,
  select: 8,
  success: [8, 36, 12],
  warning: [12, 40, 12],
  error: [18, 36, 18],
  recordStart: 12,
  recordStop: [8, 28, 8],
  navSnap: 7,
  swipeCommit: 10,
  sliderTick: 3,
};

let lastHapticTimestamp = 0;
let iosSwitchEl: HTMLInputElement | null = null;
let audioCtx: AudioContext | null = null;

export function getScaledHapticPattern(
  kind: HapticKind,
  strength: HapticStrength,
  reducedMotion: boolean,
): number | number[] {
  const source = reducedMotion || strength === 'light' ? LIGHT_PATTERNS : BASE_PATTERNS;
  const raw = source[kind] ?? 8;
  if (reducedMotion) {
    const single = Array.isArray(raw) ? raw[0] : raw;
    return Math.min(single, 8);
  }
  return raw;
}

export function canVibrate(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function' &&
    !/iphone|ipad|ipod/i.test(navigator.userAgent || '')
  );
}

function getOrCreateIOSSwitch(): HTMLInputElement | null {
  if (typeof document === 'undefined') return null;
  if (iosSwitchEl && document.body.contains(iosSwitchEl)) return iosSwitchEl;
  try {
    const label = document.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText =
      'position:fixed;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.tabIndex = -1;
    label.appendChild(input);
    document.body.appendChild(label);
    iosSwitchEl = input;
    return iosSwitchEl;
  } catch {
    return null;
  }
}

function triggerIOSSwitchHaptic(): boolean {
  if (typeof navigator === 'undefined') return false;
  const isAppleTouch =
    /iphone|ipad|ipod/i.test(navigator.userAgent || '') ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!isAppleTouch) return false;
  const sw = getOrCreateIOSSwitch();
  if (!sw) return false;
  try {
    sw.click();
    return true;
  } catch {
    return false;
  }
}

export function preloadTickAudio(): void {
  if (typeof window === 'undefined' || audioCtx) return;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) {
      audioCtx = new Ctor();
    }
  } catch {
    // Ignore audio context restriction
  }
}

function playSoftAudioTick(): void {
  if (typeof window === 'undefined') return;
  try {
    if (!audioCtx) preloadTickAudio();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.01);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.014);
  } catch {
    // Ignore sound failures
  }
}

function playVisualPressFeedback(target?: HTMLElement | null, showRipple = false): void {
  if (!target) return;
  try {
    gsap.killTweensOf(target, 'scale');
    gsap.fromTo(
      target,
      { scale: 1 },
      {
        scale: 0.97,
        duration: 0.06,
        ease: 'power3.out',
        yoyo: true,
        repeat: 1,
        clearProps: 'transform',
      },
    );
    if (showRipple) {
      target.classList.add('haptic-ring-pulse');
      window.setTimeout(() => {
        target.classList.remove('haptic-ring-pulse');
      }, 130);
    }
  } catch {
    // Safe fallback
  }
}

export function triggerHapticPulse(
  kind: HapticKind = 'tap',
  config: HapticConfig,
  options?: { target?: HTMLElement | null; forceVisualOnly?: boolean },
): boolean {
  const now = Date.now();
  if (now - lastHapticTimestamp < 40) {
    return false;
  }
  lastHapticTimestamp = now;

  let firedHardware = false;

  if (config.enabled && !options?.forceVisualOnly) {
    const pattern = getScaledHapticPattern(kind, config.strength, config.reducedMotion);
    if (canVibrate()) {
      try {
        firedHardware = navigator.vibrate(pattern);
      } catch {
        firedHardware = false;
      }
    } else {
      firedHardware = triggerIOSSwitchHaptic();
    }

    if (config.soundTicks) {
      playSoftAudioTick();
    }
  }

  if (!config.reducedMotion) {
    playVisualPressFeedback(options?.target, config.enabled && !firedHardware);
  }

  return firedHardware;
}
