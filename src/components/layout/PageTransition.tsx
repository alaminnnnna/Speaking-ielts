import { useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useUI } from '../../store/useUI';
import {
  EASE,
  DURATION,
  consumeFlipTransition,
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

      if (flipTargetSelector && consumeFlipTransition(flipTargetSelector)) {
        ScrollTrigger.refresh();
        return;
      }

      if (isMotionReduced()) {
        gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2, clearProps: 'opacity' });
        return;
      }

      if (directional || transitionKind === 'sibling') {
        const offsetX = navDirection > 0 ? 34 : -34;
        gsap.fromTo(
          el,
          { opacity: 0, x: offsetX },
          {
            opacity: 1,
            x: 0,
            duration: DURATION.sibling,
            ease: EASE.royal,
            clearProps: 'transform,opacity',
          },
        );
      } else if (transitionKind === 'quick') {
        gsap.fromTo(
          el,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            ease: EASE.royal,
            clearProps: 'transform,opacity',
          },
        );
      } else {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            ease: EASE.royal,
            clearProps: 'transform,opacity',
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
