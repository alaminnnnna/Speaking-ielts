import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { useViewport } from '../../hooks/useViewport';
import { useHotkeys } from '../../hooks/useHotkeys';
import { useGlobalHapticsDelegation } from '../../hooks/useHaptics';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { usePerfTier } from '../../hooks/usePerfTier';
import { useUI, type TransitionKind } from '../../store/useUI';
import { syncProgressFromIndexedDB } from '../../store/useProgress';
import { getActivePerfTier, initPerfEngine } from '../../lib/perf';
import {
  EASE,
  DURATION,
  captureFlipTarget,
  destroyLenis,
  getPerfScaledDuration,
  gsap,
  initLenis,
  isCoarsePointerDevice,
  isMotionReduced,
} from '../../lib/motion';
import {
  animateCurtainRevealOut,
  navigateWithTransition,
  registerTransitionHandlers,
} from '../../lib/transitionController';
import { CommandPalette } from '../search/CommandPalette';
import { ShortcutsSheet } from '../ui/ShortcutsSheet';
import { PWAInstallBanner } from '../pwa/PWAInstallCard';
import { PWAUpdateToast } from '../pwa/PWAUpdateToast';
import { DesktopShell } from './DesktopShell';
import { MobileShell } from './MobileShell';

export function AppShell({ children }: { children: ReactNode }) {
  const { mounted, isDesktop } = useViewport();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const perfTier = usePerfTier();

  const setCommandOpen = useUI((s) => s.setCommandOpen);
  const commandOpen = useUI((s) => s.commandOpen);
  const shortcutsOpen = useUI((s) => s.shortcutsOpen);
  const setTransitionKind = useUI((s) => s.setTransitionKind);
  const transitionKind = useUI((s) => s.transitionKind);

  const curtainRef = useRef<HTMLDivElement>(null);
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  useGlobalHapticsDelegation();

  // Initialize hardware/FPS perf engine & recover IndexedDB progress
  useEffect(() => {
    const cleanupPerf = initPerfEngine();
    void syncProgressFromIndexedDB();
    return cleanupPerf;
  }, []);

  // Initialize / teardown Lenis smooth scrolling synced to GSAP ticker
  useEffect(() => {
    if (reduced || perfTier === 'lite' || (perfTier === 'balanced' && isCoarsePointerDevice())) {
      destroyLenis();
      return;
    }
    initLenis();
    return () => {
      destroyLenis();
    };
  }, [reduced, perfTier]);

  // Register global ink curtain + sibling exit transition runner
  useEffect(() => {
    const unregister = registerTransitionHandlers({
      getCurrentPath: () => pathnameRef.current,
      runExit: (kind: TransitionKind, direction: 1 | -1) =>
        new Promise<void>((resolve) => {
          const stage = document.querySelector<HTMLElement>('[data-page-stage="true"]');
          const curtain = curtainRef.current;
          const tier = getActivePerfTier();

          if (isMotionReduced() || tier === 'lite') {
            resolve();
            return;
          }

          if (kind === 'sibling' || kind === 'quick') {
            if (!stage) {
              resolve();
              return;
            }
            const exitX = kind === 'sibling' ? (direction > 0 ? -28 : 28) : 0;
            const exitY = kind === 'quick' ? -10 : 0;
            gsap.to(stage, {
              opacity: 0,
              x: exitX,
              y: exitY,
              duration: getPerfScaledDuration(kind === 'sibling' ? 0.22 : 0.24, tier),
              ease: EASE.ui,
              force3D: true,
              onComplete: resolve,
            });
            return;
          }

          // Ink (#101828) curtain wipe with hairline yellow edge
          const tl = gsap.timeline({ onComplete: resolve });
          if (stage) {
            tl.to(
              stage,
              {
                opacity: 0.15,
                y: -24,
                duration: getPerfScaledDuration(0.35, tier),
                ease: EASE.ui,
                force3D: true,
              },
              0,
            );
          }
          if (curtain) {
            tl.fromTo(
              curtain,
              { scaleY: 0, opacity: 1, transformOrigin: 'bottom center', pointerEvents: 'auto' },
              {
                scaleY: 1,
                duration: getPerfScaledDuration(DURATION.pageCurtain * 0.65, tier),
                ease: EASE.transition,
                force3D: true,
              },
              0.08,
            );
          }
        }),
    });
    return unregister;
  }, []);

  // Wipe curtain open after new route renders
  useEffect(() => {
    if (transitionKind === 'curtain' && perfTier !== 'lite') {
      animateCurtainRevealOut(curtainRef.current);
    } else if (curtainRef.current) {
      gsap.set(curtainRef.current, { scaleY: 0, opacity: 0, pointerEvents: 'none' });
    }
  }, [pathname, transitionKind, perfTier]);

  // Intercept internal Link clicks so curtain/quick/Flip transitions run cleanly
  useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = (e.target instanceof Element ? e.target : null)?.closest<HTMLAnchorElement>('a[href]');
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref.startsWith('/')) return;

      e.preventDefault();

      const flipTarget = anchor.dataset.flipSource;
      if (flipTarget) {
        captureFlipTarget(anchor);
      }

      const kindAttr = anchor.dataset.transition as TransitionKind | undefined;
      const kind: TransitionKind = flipTarget ? 'flip' : kindAttr ?? 'curtain';
      setTransitionKind(kind);
      navigateWithTransition(rawHref, navigate, { kind, direction: 1 });
    };

    document.addEventListener('click', onDocumentClick);
    return () => document.removeEventListener('click', onDocumentClick);
  }, [navigate, setTransitionKind]);

  useHotkeys(
    (e) => {
      if (commandOpen || shortcutsOpen) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setCommandOpen(true);
      }
    },
    [commandOpen, shortcutsOpen, setCommandOpen],
  );

  const contentWithBanner = (
    <>
      <PWAInstallBanner />
      {children}
    </>
  );

  return (
    <>
      {/* Subtle 3% static SVG film-grain overlay (hidden automatically outside full tier via CSS) */}
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none fixed inset-0 z-[65] opacity-[0.03]"
      />

      {/* Ink (#101828) page-transition curtain with hairline yellow edge */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        style={{ transform: 'scaleY(0)', opacity: 0 }}
        className="pointer-events-none fixed inset-0 z-[70] border-b-2 border-t-2 border-[#FFD400] bg-[#101828]"
      />

      <PWAUpdateToast />
      <CommandPalette />
      <ShortcutsSheet />

      {!mounted ? (
        <div className="min-h-dvh bg-[#F7F7F7] text-[#101828]">
          <div className="mx-auto max-w-5xl px-4 py-8">{contentWithBanner}</div>
        </div>
      ) : isDesktop ? (
        <DesktopShell>{contentWithBanner}</DesktopShell>
      ) : (
        <MobileShell>{contentWithBanner}</MobileShell>
      )}

      <Analytics />
      <SpeedInsights />
    </>
  );
}
