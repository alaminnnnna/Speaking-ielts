import { useRef } from 'react';
import { EASE, gsap, isMotionReduced, useGSAP } from '../../lib/motion';

const BAR_HEIGHTS = [0.45, 0.85, 0.6, 1.0, 0.72, 0.92, 0.5, 0.78, 0.62];

export function WaveformBar({ active }: { active: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const bars = wrapRef.current?.querySelectorAll<HTMLElement>('[data-bar]');
      if (!bars?.length) return;
      const reduced = isMotionReduced();

      bars.forEach((bar, i) => {
        gsap.killTweensOf(bar);
        if (active && !reduced) {
          const peak = BAR_HEIGHTS[i % BAR_HEIGHTS.length];
          gsap.fromTo(
            bar,
            { scaleY: 0.24 },
            {
              scaleY: peak,
              duration: 0.45 + (i % 3) * 0.12,
              repeat: -1,
              yoyo: true,
              ease: EASE.loop,
              delay: i * 0.07,
            },
          );
        } else {
          gsap.to(bar, {
            scaleY: active ? 0.65 : 0.22,
            duration: 0.25,
            ease: EASE.ui,
          });
        }
      });
    },
    { scope: wrapRef, dependencies: [active] },
  );

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="flex h-8 items-center justify-center gap-1"
    >
      {BAR_HEIGHTS.map((_, i) => (
        <span
          key={i}
          data-bar
          className="h-7 w-1 origin-center rounded-full bg-[#101828]"
        />
      ))}
    </div>
  );
}
