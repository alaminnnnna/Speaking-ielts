import { useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useUI } from '../../store/useUI';
import { getActivePerfTier } from '../../lib/perf';
import {
  EASE,
  DURATION,
  consumeFlipTransition,
  getPerfScaledDuration,
  gsap,
  isMotionReduced,
  ScrollTrigger,
  useGSAP,
} from '../../lib/motion';

export function PageTransition({
  children,
  directional = false,
  flipTargetSelector,
}: {
  children: ReactNode;
  directional?: boolean;
  flipTargetSelector?: string;
}) {
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const navDirection = useUI((s) => s.navDirection);
  const transitionKind = useUI((s) => s.transitionKind);

  useGSAP(
    () => {
      const el = mainRef.current;
      if (!el) return;
      const tier = getActivePerfTier();

      if (flipTargetSelector && consumeFlipTransition(flipTargetSelector)) {
        ScrollTrigger.refresh();
        return;
      }

      if (isMotionReduced() || tier === 'lite') {
        gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.14, clearProps: 'opacity' });
        return;
      }

      if (directional || transitionKind === 'sibling') {
        const offsetX = navDirection > 0 ? 32 : -32;
        gsap.fromTo(
          el,
          { opacity: 0, x: offsetX },
          {
            opacity: 1,
            x: 0,
            duration: getPerfScaledDuration(DURATION.sibling, tier),
            ease: EASE.royal,
            force3D: true,
            clearProps: 'transform,opacity,willChange',
          },
        );
      } else if (transitionKind === 'quick') {
        gsap.fromTo(
          el,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: getPerfScaledDuration(0.42, tier),
            ease: EASE.royal,
            force3D: true,
            clearProps: 'transform,opacity,willChange',
          },
        );
      } else {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: getPerfScaledDuration(0.72, tier),
            ease: EASE.royal,
            force3D: true,
            clearProps: 'transform,opacity,willChange',
          },
        );
      }

      const timer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 120);

      return () => {
        window.clearTimeout(timer);
      };
    },
    { scope: mainRef, dependencies: [pathname] },
  );

  return (
    <main ref={mainRef} data-page-stage="true" className="w-full">
      {children}
    </main>
  );
}
