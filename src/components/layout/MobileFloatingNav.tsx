import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Home,
  Layers,
  MessageSquare,
  Mic,
  Search,
  Sparkles,
  SquareStack,
  TrendingUp,
} from 'lucide-react';
import { coreVocabTopics } from '../../data';
import { cn } from '../../lib/utils';
import { EASE, Observer, gsap, isMotionReduced, useGSAP } from '../../lib/motion';
import { navigateWithTransition } from '../../lib/transitionController';
import { useHaptics } from '../../hooks/useHaptics';
import { useUI } from '../../store/useUI';

interface FloatingNavItem {
  id: string;
  to: string;
  label: string;
  icon: typeof Home;
  match: (pathname: string) => boolean;
}

export function MobileFloatingNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isRecording = useUI((s) => s.isRecording);
  const setTransitionKind = useUI((s) => s.setTransitionKind);
  const setCommandOpen = useUI((s) => s.setCommandOpen);
  const { trigger } = useHaptics();

  const barRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lampRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const iconRefs = useRef<Map<string, HTMLSpanElement>>(new Map());

  const [maskStyle, setMaskStyle] = useState<string>('none');
  const [longPressId, setLongPressId] = useState<string | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const isPointerHoveringRef = useRef(false);
  const lastSnapIdRef = useRef<string | null>(null);

  const firstVocabSlug = coreVocabTopics[0]?.slug ?? 'environment';

  const items = useMemo<FloatingNavItem[]>(
    () => [
      { id: 'home', to: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
      {
        id: 'part1',
        to: '/speaking/part-1',
        label: 'Part 1',
        icon: Mic,
        match: (p) => p.startsWith('/speaking/part-1'),
      },
      {
        id: 'part2',
        to: '/speaking/part-2',
        label: 'Part 2',
        icon: Layers,
        match: (p) => p.startsWith('/speaking/part-2'),
      },
      {
        id: 'part3',
        to: '/speaking/part-3',
        label: 'Part 3',
        icon: MessageSquare,
        match: (p) => p.startsWith('/speaking/part-3'),
      },
      {
        id: 'mock',
        to: '/speaking/mock-test',
        label: 'Mock Test',
        icon: Sparkles,
        match: (p) => p.startsWith('/speaking/mock-test'),
      },
      {
        id: 'vocab',
        to: '/vocabulary',
        label: 'Vocabulary',
        icon: BookOpen,
        match: (p) => p.startsWith('/vocabulary') && !p.includes('/flashcards'),
      },
      {
        id: 'flashcards',
        to: `/vocabulary/${firstVocabSlug}/flashcards`,
        label: 'Flashcards',
        icon: SquareStack,
        match: (p) => p.includes('/flashcards'),
      },
      {
        id: 'progress',
        to: '/progress',
        label: 'Progress',
        icon: TrendingUp,
        match: (p) => p === '/progress',
      },
      {
        id: 'guide',
        to: '/guide',
        label: 'Guide',
        icon: Compass,
        match: (p) => p === '/guide',
      },
      {
        id: 'search',
        to: '/search',
        label: 'Search',
        icon: Search,
        match: (p) => p === '/search',
      },
    ],
    [firstVocabSlug],
  );

  const activeItem = useMemo(
    () => items.find((i) => i.match(pathname)) ?? items[0],
    [items, pathname],
  );

  // Sync edge fade masks when scrolling horizontally
  const updateEdgeMask = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const { scrollLeft, scrollWidth, clientWidth } = scroller;
    const hasLeft = scrollLeft > 6;
    const hasRight = scrollLeft + clientWidth < scrollWidth - 6;

    if (!hasLeft && !hasRight) {
      setMaskStyle('none');
    } else if (hasLeft && hasRight) {
      setMaskStyle(
        'linear-gradient(to right, transparent 0px, black 22px, black calc(100% - 22px), transparent 100%)',
      );
    } else if (hasLeft) {
      setMaskStyle('linear-gradient(to right, transparent 0px, black 24px, black 100%)');
    } else {
      setMaskStyle(
        'linear-gradient(to right, black 0px, black calc(100% - 24px), transparent 100%)',
      );
    }
  }, []);

  // Measure target lamp position relative to scroll track
  const moveIndicatorToId = useCallback(
    (id: string, immediate = false) => {
      const btn = itemRefs.current.get(id);
      const track = trackRef.current;
      const lamp = lampRef.current;
      const glow = glowRef.current;
      if (!btn || !track || !lamp || !glow) return;

      const trackRect = track.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const x = btnRect.left - trackRect.left + btnRect.width / 2;
      const targetScaleX = Math.max(0.75, Math.min(1.4, (btnRect.width - 14) / 52));

      if (immediate || isMotionReduced()) {
        gsap.set(lamp, { x: x - 26, scaleX: targetScaleX, opacity: 1 });
        gsap.set(glow, { x: x - 14, opacity: 0.9 });
      } else {
        gsap.to(lamp, {
          x: x - 26,
          scaleX: targetScaleX,
          opacity: 1,
          duration: 0.6,
          ease: EASE.royal,
          overwrite: 'auto',
        });
        gsap.to(glow, {
          x: x - 14,
          opacity: 0.9,
          duration: 0.6,
          ease: EASE.royal,
          overwrite: 'auto',
        });
      }
    },
    [],
  );

  // Auto-center active item smoothly on route change
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const btn = itemRefs.current.get(activeItem.id);
    if (!scroller || !btn) return;

    moveIndicatorToId(activeItem.id, false);

    const targetScrollLeft = Math.max(
      0,
      Math.min(
        scroller.scrollWidth - scroller.clientWidth,
        btn.offsetLeft - scroller.clientWidth / 2 + btn.offsetWidth / 2,
      ),
    );

    if (isMotionReduced()) {
      scroller.scrollLeft = targetScrollLeft;
      updateEdgeMask();
      return;
    }

    gsap.to(scroller, {
      scrollTo: { x: targetScrollLeft },
      duration: 0.6,
      ease: EASE.royal,
      overwrite: 'auto',
      onUpdate: updateEdgeMask,
    });
  }, [activeItem.id, moveIndicatorToId, updateEdgeMask]);

  // Keep lamp aligned on horizontal scroll and resize/orientation changes
  useEffect(() => {
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!scroller || !track) return;

    updateEdgeMask();

    const onScrollOrResize = () => {
      updateEdgeMask();
      if (!isPointerHoveringRef.current) {
        moveIndicatorToId(activeItem.id, true);
      }
    };

    const ro = new ResizeObserver(onScrollOrResize);
    ro.observe(scroller);
    ro.observe(track);
    scroller.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('orientationchange', onScrollOrResize);

    return () => {
      ro.disconnect();
      scroller.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('orientationchange', onScrollOrResize);
    };
  }, [activeItem.id, moveIndicatorToId, updateEdgeMask]);

  // Magnetic hover / finger-drag spotlight + nearest-icon pull
  useEffect(() => {
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    const lamp = lampRef.current;
    const glow = glowRef.current;
    if (!scroller || !track || !lamp || !glow) return;

    const lampX = gsap.quickTo(lamp, 'x', { duration: 0.35, ease: EASE.ui });
    const glowX = gsap.quickTo(glow, 'x', { duration: 0.35, ease: EASE.ui });

    const resetPulls = () => {
      iconRefs.current.forEach((iconEl) => {
        gsap.to(iconEl, {
          x: 0,
          scale: 1,
          duration: 0.4,
          ease: EASE.ui,
          overwrite: 'auto',
        });
      });
    };

    const findNearest = (clientX: number) => {
      let bestId = activeItem.id;
      let bestDist = Infinity;
      let bestCenterTrackX = 0;
      const trackRect = track.getBoundingClientRect();

      items.forEach((item) => {
        const btn = itemRefs.current.get(item.id);
        if (!btn) return;
        const r = btn.getBoundingClientRect();
        const centerClientX = r.left + r.width / 2;
        const dist = Math.abs(clientX - centerClientX);
        if (dist < bestDist) {
          bestDist = dist;
          bestId = item.id;
          bestCenterTrackX = centerClientX - trackRect.left;
        }
      });

      return { bestId, bestDist, bestCenterTrackX, trackRect };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isMotionReduced() || isRecording) return;
      isPointerHoveringRef.current = true;
      const trackRect = track.getBoundingClientRect();
      const pointerTrackX = e.clientX - trackRect.left;
      lampX(pointerTrackX - 26);
      glowX(pointerTrackX - 14);

      const { bestId } = findNearest(e.clientX);
      if (bestId !== lastSnapIdRef.current) {
        lastSnapIdRef.current = bestId;
      }

      // Subtle 4-6px magnetic pull + 1.06 scale toward pointer
      items.forEach((item) => {
        const btn = itemRefs.current.get(item.id);
        const iconEl = iconRefs.current.get(item.id);
        if (!btn || !iconEl) return;
        const r = btn.getBoundingClientRect();
        const centerX = r.left + r.width / 2;
        const delta = e.clientX - centerX;
        const dist = Math.abs(delta);
        if (dist < 56) {
          const pull = Math.max(-5, Math.min(5, delta * 0.14));
          const scale = item.id === bestId ? 1.06 : 1.02;
          gsap.to(iconEl, { x: pull, scale, duration: 0.28, ease: EASE.ui, overwrite: 'auto' });
        } else {
          gsap.to(iconEl, { x: 0, scale: 1, duration: 0.3, ease: EASE.ui, overwrite: 'auto' });
        }
      });
    };

    const handlePointerEnd = () => {
      isPointerHoveringRef.current = false;
      lastSnapIdRef.current = null;
      resetPulls();
      moveIndicatorToId(activeItem.id, false);
    };

    scroller.addEventListener('pointermove', handlePointerMove, { passive: true });
    scroller.addEventListener('pointerleave', handlePointerEnd, { passive: true });
    scroller.addEventListener('pointerup', handlePointerEnd, { passive: true });
    scroller.addEventListener('pointercancel', handlePointerEnd, { passive: true });

    return () => {
      scroller.removeEventListener('pointermove', handlePointerMove);
      scroller.removeEventListener('pointerleave', handlePointerEnd);
      scroller.removeEventListener('pointerup', handlePointerEnd);
      scroller.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, [activeItem.id, isRecording, items, moveIndicatorToId]);

  // Hide on scroll down, return on scroll up (GSAP Observer)
  useGSAP(
    () => {
      const bar = barRef.current;
      if (!bar || isMotionReduced()) return;

      const obs = Observer.create({
        target: window,
        type: 'scroll,wheel,touch',
        tolerance: 14,
        onDown: () => {
          if (window.scrollY > 120) {
            gsap.to(bar, {
              y: 22,
              opacity: 0,
              duration: 0.45,
              ease: EASE.royal,
              overwrite: 'auto',
              pointerEvents: 'none',
            });
          }
        },
        onUp: () => {
          gsap.to(bar, {
            y: 0,
            opacity: isRecording ? 0.4 : 1,
            duration: 0.45,
            ease: EASE.royal,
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
        duration: 0.3,
        ease: EASE.ui,
      });
    },
    { dependencies: [isRecording] },
  );

  const handleActivateItem = (item: FloatingNavItem) => {
    if (isRecording) return;
    trigger('navSnap');
    if (item.id === 'search' && pathname === '/search') {
      setCommandOpen(true);
      return;
    }
    setTransitionKind('quick');
    navigateWithTransition(item.to, navigate, { kind: 'quick', direction: 1 });
  };

  return (
    <nav
      ref={barRef}
      aria-label="Mobile floating navigation"
      className={cn(
        'fixed inset-x-3.5 z-40 mx-auto h-[66px] max-w-lg rounded-[30px] border border-[#E5E7EB] bg-white/92 backdrop-blur-md transition-opacity',
        'bottom-[max(0.75rem,env(safe-area-inset-bottom))]',
        'shadow-[0_14px_38px_rgba(16,24,40,0.12),0_2px_8px_rgba(16,24,40,0.06)]',
        isRecording && 'pointer-events-none opacity-40',
      )}
    >
      <div
        ref={scrollerRef}
        data-lenis-prevent
        style={{
          WebkitMaskImage: maskStyle,
          maskImage: maskStyle,
        }}
        className="no-scrollbar relative flex h-full w-full touch-pan-x snap-x snap-proximity items-center overflow-x-auto overscroll-x-contain px-2"
      >
        <div ref={trackRef} className="relative flex h-full items-center">
          {/* Top-edge Spotlight Radial Glow */}
          <div
            ref={glowRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 h-[10px] w-[28px] rounded-full opacity-90"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255,212,0,0.92) 0%, rgba(255,212,0,0) 74%)',
              filter: 'blur(4px)',
            }}
          />

          {/* Sliding Yellow Lamp Pill */}
          <div
            ref={lampRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-0 h-[32px] w-[52px] origin-center rounded-2xl bg-[#FFD400]"
          />

          {items.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeItem.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  if (el) itemRefs.current.set(item.id, el);
                  else itemRefs.current.delete(item.id);
                }}
                type="button"
                data-haptic="navSnap"
                aria-current={active ? 'page' : undefined}
                aria-label={item.label}
                onClick={() => handleActivateItem(item)}
                onPointerDown={() => {
                  if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
                  longPressTimerRef.current = window.setTimeout(() => {
                    setLongPressId(item.id);
                    trigger('select');
                  }, 450);
                }}
                onPointerUp={() => {
                  if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
                  window.setTimeout(() => setLongPressId(null), 900);
                }}
                onPointerCancel={() => {
                  if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
                  setLongPressId(null);
                }}
                className="relative z-10 flex h-full min-w-[68px] shrink-0 snap-center flex-col items-center justify-center px-1.5 pt-1 focus-visible:outline-2 focus-visible:outline-[#FFD400]"
              >
                {longPressId === item.id && (
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute -top-9 rounded-full bg-[#101828] px-2.5 py-1 text-[10px] font-extrabold whitespace-nowrap text-white shadow-md"
                  >
                    {item.label}
                  </span>
                )}

                <span
                  ref={(el) => {
                    if (el) iconRefs.current.set(item.id, el);
                    else iconRefs.current.delete(item.id);
                  }}
                  className="inline-flex h-7 items-center justify-center"
                >
                  <Icon
                    strokeWidth={active ? 2.1 : 1.75}
                    className={cn(
                      'h-[18px] w-[18px] transition-colors',
                      active ? 'text-[#101828]' : 'text-[#6B7280]',
                    )}
                  />
                </span>

                <span
                  className={cn(
                    'mt-0.5 text-[10px] font-extrabold whitespace-nowrap tracking-tight text-[#101828] transition-all duration-300',
                    active ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0',
                  )}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
