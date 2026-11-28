import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Home, Info, Mic, TrendingUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import { getActivePerfTier } from '../../lib/perf';
import { EASE, Observer, getPerfScaledDuration, gsap, isMotionReduced, useGSAP } from '../../lib/motion';
import { navigateWithTransition } from '../../lib/transitionController';
import { useHaptics } from '../../hooks/useHaptics';
import { useUI } from '../../store/useUI';

export interface PrimaryTabItem {
  id: 'home' | 'speaking' | 'vocabulary' | 'progress' | 'about';
  to: string;
  label: string;
  icon: typeof Home;
  match: (pathname: string) => boolean;
}

export const PRIMARY_MOBILE_TABS: PrimaryTabItem[] = [
  { id: 'home', to: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
  {
    id: 'speaking',
    to: '/speaking',
    label: 'Speaking',
    icon: Mic,
    match: (p) => p.startsWith('/speaking'),
  },
  {
    id: 'vocabulary',
    to: '/vocabulary',
    label: 'Vocabulary',
    icon: BookOpen,
    match: (p) => p.startsWith('/vocabulary'),
  },
  {
    id: 'progress',
    to: '/progress',
    label: 'Progress',
    icon: TrendingUp,
    match: (p) => p === '/progress',
  },
  {
    id: 'about',
    to: '/about',
    label: 'About',
    icon: Info,
    match: (p) => p === '/about',
  },
];

const NEON_WIDTH = 50;

export function MobileFloatingNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isRecording = useUI((s) => s.isRecording);
  const setTransitionKind = useUI((s) => s.setTransitionKind);
  const { trigger } = useHaptics();

  const barRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const neonRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const iconRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const firstMountRef = useRef(true);

  const [previewId, setPreviewId] = useState<string | null>(null);
  const isDraggingRef = useRef(false);
  const suppressClickRef = useRef(false);

  const activeIndex = useMemo(() => {
    const idx = PRIMARY_MOBILE_TABS.findIndex((t) => t.match(pathname));
    return idx >= 0 ? idx : 0;
  }, [pathname]);

  const activeItem = PRIMARY_MOBILE_TABS[activeIndex];

  const getTabCenterX = useCallback((idx: number): number => {
    const track = trackRef.current;
    const btn = tabRefs.current[idx];
    if (!track || !btn) return 0;
    const trackWidth = track.clientWidth;
    if (trackWidth > 0) {
      const colW = trackWidth / PRIMARY_MOBILE_TABS.length;
      return colW * idx + colW / 2 - NEON_WIDTH / 2;
    }
    return 0;
  }, []);

  const snapNeonToIndex = useCallback(
    (idx: number, immediate = false) => {
      const neon = neonRef.current;
      if (!neon) return;
      const targetX = getTabCenterX(idx);

      if (immediate || isMotionReduced()) {
        gsap.set(neon, { x: targetX, opacity: 1, force3D: true });
        return;
      }

      gsap.to(neon, {
        x: targetX,
        opacity: 1,
        duration: getPerfScaledDuration(0.5),
        ease: EASE.royal,
        force3D: true,
        overwrite: 'auto',
      });
    },
    [getTabCenterX],
  );

  useLayoutEffect(() => {
    const immediate = firstMountRef.current;
    firstMountRef.current = false;
    snapNeonToIndex(activeIndex, immediate);
  }, [activeIndex, snapNeonToIndex]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onResize = () => {
      if (!isDraggingRef.current) {
        snapNeonToIndex(activeIndex, true);
      }
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(track);
    window.addEventListener('orientationchange', onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener('orientationchange', onResize);
    };
  }, [activeIndex, snapNeonToIndex]);

  const navigateToTabIndex = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(PRIMARY_MOBILE_TABS.length - 1, nextIndex));
      const target = PRIMARY_MOBILE_TABS[clamped];
      if (!target || isRecording) return;

      const direction: 1 | -1 = clamped >= activeIndex ? 1 : -1;
      trigger('select');
      snapNeonToIndex(clamped, false);

      if (target.to === pathname) return;
      setTransitionKind('sibling');
      navigateWithTransition(target.to, navigate, { kind: 'sibling', direction });
    },
    [activeIndex, isRecording, navigate, pathname, setTransitionKind, snapNeonToIndex, trigger],
  );

  // Full 1:1 drag-to-navigate on the neon pill or horizontal swipe across the bar
  useEffect(() => {
    const track = trackRef.current;
    const neon = neonRef.current;
    if (!track || !neon) return;

    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let startNeonX = 0;
    let horizontalEngaged = false;
    let lastMoveX = 0;
    let lastMoveTime = 0;
    let velocityX = 0;

    const resetIconPulls = () => {
      iconRefs.current.forEach((iconEl) => {
        if (!iconEl) return;
        gsap.to(iconEl, {
          x: 0,
          scale: 1,
          duration: getPerfScaledDuration(0.32),
          ease: EASE.ui,
          force3D: true,
          overwrite: 'auto',
        });
      });
      setPreviewId(null);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isRecording || e.button > 0) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastMoveX = e.clientX;
      lastMoveTime = performance.now();
      velocityX = 0;
      startNeonX = getTabCenterX(activeIndex);
      horizontalEngaged = false;

      // Capture immediately if touch/mouse begins right over the active neon pill zone
      const rect = track.getBoundingClientRect();
      const colW = rect.width / PRIMARY_MOBILE_TABS.length;
      const pointerIdx = Math.floor((e.clientX - rect.left) / Math.max(1, colW));
      if (pointerIdx === activeIndex && e.pointerType !== 'mouse') {
        horizontalEngaged = true;
        isDraggingRef.current = true;
        try {
          track.setPointerCapture(pointerId);
        } catch {
          // Ignore unsupported capture
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointerId !== e.pointerId || isRecording) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!horizontalEngaged) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          horizontalEngaged = true;
          isDraggingRef.current = true;
          suppressClickRef.current = true;
          try {
            track.setPointerCapture(pointerId);
          } catch {
            // Ignore
          }
        } else {
          return;
        }
      }

      const now = performance.now();
      const dt = Math.max(1, now - lastMoveTime);
      velocityX = (e.clientX - lastMoveX) / dt;
      lastMoveX = e.clientX;
      lastMoveTime = now;

      const trackWidth = track.clientWidth;
      const minX = getTabCenterX(0);
      const maxX = getTabCenterX(PRIMARY_MOBILE_TABS.length - 1);
      const rawX = startNeonX + dx;
      const clampedX = Math.max(minX, Math.min(maxX, rawX));

      // 1:1 GPU transform follow on the single neon indicator
      gsap.set(neon, { x: clampedX, force3D: true });

      // Magnetic pull (<=5px) + scale(1.06) & active color preview on nearest tab
      const neonCenter = clampedX + NEON_WIDTH / 2;
      const colW = trackWidth / PRIMARY_MOBILE_TABS.length;
      const nearestIdx = Math.max(
        0,
        Math.min(PRIMARY_MOBILE_TABS.length - 1, Math.floor(neonCenter / Math.max(1, colW))),
      );
      setPreviewId(PRIMARY_MOBILE_TABS[nearestIdx].id);

      PRIMARY_MOBILE_TABS.forEach((_, i) => {
        const iconEl = iconRefs.current[i];
        if (!iconEl) return;
        const tabCenter = colW * i + colW / 2;
        const delta = neonCenter - tabCenter;
        if (Math.abs(delta) < colW * 0.7) {
          const pull = Math.max(-5, Math.min(5, delta * 0.14));
          const scale = i === nearestIdx ? 1.06 : 1.02;
          gsap.set(iconEl, { x: pull, scale, force3D: true });
        } else {
          gsap.set(iconEl, { x: 0, scale: 1, force3D: true });
        }
      });
    };

    const finishDrag = (e: PointerEvent, cancelled = false) => {
      if (pointerId !== e.pointerId) return;
      pointerId = null;

      if (!horizontalEngaged) {
        isDraggingRef.current = false;
        resetIconPulls();
        return;
      }

      isDraggingRef.current = false;
      try {
        if (track.hasPointerCapture(e.pointerId)) {
          track.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }

      const dx = e.clientX - startX;
      const trackWidth = track.clientWidth || 320;
      const tabWidth = trackWidth / PRIMARY_MOBILE_TABS.length;
      const minX = getTabCenterX(0);
      const maxX = getTabCenterX(PRIMARY_MOBILE_TABS.length - 1);
      const currentX = Math.max(minX, Math.min(maxX, startNeonX + dx));
      const neonCenter = currentX + NEON_WIDTH / 2;
      const nearestIdx = Math.max(
        0,
        Math.min(PRIMARY_MOBILE_TABS.length - 1, Math.floor(neonCenter / Math.max(1, tabWidth))),
      );

      resetIconPulls();
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);

      if (cancelled) {
        snapNeonToIndex(activeIndex, false);
        return;
      }

      const commitByDistance = Math.abs(dx) > tabWidth * 0.4;
      const commitByVelocity = Math.abs(velocityX) > 0.4;

      if (commitByDistance || commitByVelocity) {
        let targetIdx = nearestIdx;
        if (targetIdx === activeIndex) {
          targetIdx = dx < 0 || velocityX < -0.4 ? activeIndex - 1 : activeIndex + 1;
        }
        targetIdx = Math.max(0, Math.min(PRIMARY_MOBILE_TABS.length - 1, targetIdx));
        if (targetIdx !== activeIndex) {
          navigateToTabIndex(targetIdx);
          return;
        }
      }

      // Snap cleanly back (power3.out, zero bounce)
      gsap.to(neon, {
        x: getTabCenterX(activeIndex),
        duration: getPerfScaledDuration(0.36),
        ease: EASE.ui,
        force3D: true,
        overwrite: 'auto',
      });
    };

    const onPointerUp = (e: PointerEvent) => finishDrag(e, false);
    const onPointerCancel = (e: PointerEvent) => finishDrag(e, true);

    track.addEventListener('pointerdown', onPointerDown, { passive: true });
    track.addEventListener('pointermove', onPointerMove, { passive: true });
    track.addEventListener('pointerup', onPointerUp, { passive: true });
    track.addEventListener('pointercancel', onPointerCancel, { passive: true });

    return () => {
      track.removeEventListener('pointerdown', onPointerDown);
      track.removeEventListener('pointermove', onPointerMove);
      track.removeEventListener('pointerup', onPointerUp);
      track.removeEventListener('pointercancel', onPointerCancel);
    };
  }, [activeIndex, getTabCenterX, isRecording, navigateToTabIndex, snapNeonToIndex]);

  // Hide on scroll down, return on scroll up (GSAP Observer, skipped on Lite tier)
  useGSAP(
    () => {
      const bar = barRef.current;
      if (!bar || isMotionReduced() || getActivePerfTier() === 'lite') return;

      const obs = Observer.create({
        target: window,
        type: 'scroll,wheel,touch',
        tolerance: 14,
        onDown: () => {
          if (window.scrollY > 120 && !isDraggingRef.current) {
            gsap.to(bar, {
              y: 26,
              opacity: 0,
              duration: getPerfScaledDuration(0.4),
              ease: EASE.royal,
              force3D: true,
              overwrite: 'auto',
              pointerEvents: 'none',
            });
          }
        },
        onUp: () => {
          gsap.to(bar, {
            y: 0,
            opacity: isRecording ? 0.4 : 1,
            duration: getPerfScaledDuration(0.4),
            ease: EASE.royal,
            force3D: true,
            overwrite: 'auto',
            pointerEvents: isRecording ? 'none' : 'auto',
          });
        },
      });

      return () => {
        obs.kill();
      };
    },
    { dependencies: [isRecording] },
  );

  // Recording opacity lock
  useGSAP(
    () => {
      if (!barRef.current) return;
      gsap.to(barRef.current, {
        opacity: isRecording ? 0.4 : 1,
        duration: 0.25,
        ease: EASE.ui,
        force3D: true,
      });
    },
    { dependencies: [isRecording] },
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (activeIndex + 1) % PRIMARY_MOBILE_TABS.length;
      tabRefs.current[next]?.focus();
      navigateToTabIndex(next);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (activeIndex - 1 + PRIMARY_MOBILE_TABS.length) % PRIMARY_MOBILE_TABS.length;
      tabRefs.current[prev]?.focus();
      navigateToTabIndex(prev);
    } else if (e.key === 'Home') {
      e.preventDefault();
      tabRefs.current[0]?.focus();
      navigateToTabIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = PRIMARY_MOBILE_TABS.length - 1;
      tabRefs.current[last]?.focus();
      navigateToTabIndex(last);
    }
  };

  return (
    <nav
      ref={barRef}
      aria-label="Primary mobile navigation"
      className={cn(
        'nav-glass fixed inset-x-3 z-40 mx-auto h-[66px] max-w-md rounded-[30px] border border-[#E5E7EB]',
        'bottom-[max(0.75rem,env(safe-area-inset-bottom))]',
        'shadow-[0_14px_38px_rgba(16,24,40,0.12),0_2px_8px_rgba(16,24,40,0.06)]',
        isRecording && 'pointer-events-none opacity-40',
      )}
    >
      <div
        ref={trackRef}
        role="tablist"
        aria-label="Primary sections"
        onKeyDown={handleKeyDown}
        className="relative grid h-full w-full touch-pan-y select-none grid-cols-5 items-center px-1.5"
      >
        {/* Single GPU-only Neon Indicator (Yellow #FFD400 Pill + Pre-blurred static SVG top spotlight glow) */}
        <div
          ref={neonRef}
          aria-hidden="true"
          style={{ width: `${NEON_WIDTH}px`, touchAction: 'none' }}
          className="pointer-events-none absolute inset-y-0 left-0 flex flex-col items-center"
        >
          {/* Pre-rendered radial glow gradient (never animated blur/shadow) */}
          <svg
            width="44"
            height="12"
            viewBox="0 0 44 12"
            fill="none"
            className="shrink-0"
          >
            <defs>
              <radialGradient id="neonTopGlow" cx="50%" cy="0%" r="70%">
                <stop offset="0%" stopColor="#FFD400" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#FFD400" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#FFD400" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="22" cy="2" rx="20" ry="9" fill="url(#neonTopGlow)" />
          </svg>

          {/* Yellow Pill behind active icon */}
          <div className="-mt-1.5 h-[32px] w-full rounded-2xl bg-[#FFD400]" />
        </div>

        {PRIMARY_MOBILE_TABS.map((item, idx) => {
          const Icon = item.icon;
          const isCurrent = item.id === activeItem.id;
          const isHighlighted = previewId ? previewId === item.id : isCurrent;

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-current={isCurrent ? 'page' : undefined}
              tabIndex={isCurrent ? 0 : -1}
              data-haptic="select"
              onClick={() => {
                if (suppressClickRef.current) return;
                navigateToTabIndex(idx);
              }}
              className="relative z-10 flex h-full w-full flex-col items-center justify-center rounded-[24px] px-0.5 pt-1 focus-visible:outline-2 focus-visible:outline-[#FFD400]"
            >
              <span
                ref={(el) => {
                  iconRefs.current[idx] = el;
                }}
                className="inline-flex h-7 items-center justify-center"
              >
                <Icon
                  strokeWidth={isHighlighted ? 2.1 : 1.75}
                  className={cn(
                    'h-[18px] w-[18px] transition-colors',
                    isHighlighted ? 'text-[#101828]' : 'text-[#6B7280]',
                  )}
                />
              </span>

              <span
                className={cn(
                  'mt-0.5 text-[10px] font-extrabold whitespace-nowrap tracking-tight transition-colors',
                  isHighlighted ? 'text-[#101828]' : 'text-[#6B7280]',
                )}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
