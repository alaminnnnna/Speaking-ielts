import { useLayoutEffect, useRef } from 'react';
import { cn } from '../../lib/utils';
import { EASE, getPerfScaledDuration, gsap, isMotionReduced } from '../../lib/motion';

export interface TabOption<T extends string> {
  id: T;
  label: string;
  count?: string | number;
}

interface TabsProps<T extends string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
  className?: string;
}

const BASE_PILL_SIZE = 100;

export function Tabs<T extends string>({
  options,
  value,
  onChange,
  className,
}: TabsProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const firstMountRef = useRef(true);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const pill = pillRef.current;
    const activeBtn = btnRefs.current.get(value);
    if (!container || !pill || !activeBtn) return;

    const cRect = container.getBoundingClientRect();
    const bRect = activeBtn.getBoundingClientRect();
    const x = bRect.left - cRect.left;
    const y = bRect.top - cRect.top;
    const scaleX = bRect.width / BASE_PILL_SIZE;
    const scaleY = bRect.height / BASE_PILL_SIZE;

    if (firstMountRef.current || isMotionReduced()) {
      firstMountRef.current = false;
      gsap.set(pill, {
        x,
        y,
        scaleX,
        scaleY,
        opacity: 1,
      });
      return;
    }

    gsap.to(pill, {
      x,
      y,
      scaleX,
      scaleY,
      duration: getPerfScaledDuration(0.48),
      ease: EASE.royal,
      force3D: true,
      overwrite: 'auto',
    });
  }, [value, options.length]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      className={cn(
        'relative inline-flex flex-wrap items-center gap-1 rounded-full border border-[#E5E7EB] bg-[#FAFAFA] p-1',
        className,
      )}
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        style={{ width: BASE_PILL_SIZE, height: BASE_PILL_SIZE, transformOrigin: 'top left' }}
        className="pointer-events-none absolute left-0 top-0 rounded-full bg-[#FFD400]"
      />

      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              if (el) btnRefs.current.set(opt.id, el);
              else btnRefs.current.delete(opt.id);
            }}
            role="tab"
            type="button"
            aria-selected={active}
            data-haptic="select"
            onClick={() => onChange(opt.id)}
            className={cn(
              'relative z-10 inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400]',
              active ? 'text-[#101828]' : 'text-[#6B7280] hover:text-[#101828]',
            )}
          >
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span
                className={cn(
                  'text-xs font-bold tabular-nums',
                  active ? 'text-[#101828]/80' : 'text-[#6B7280]',
                )}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
