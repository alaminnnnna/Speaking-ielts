import { useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';
import { EASE, gsap, isMotionReduced, useGSAP } from '../../lib/motion';

interface AccordionProps {
  title: ReactNode;
  subtitle?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onToggle?: () => void;
  children: ReactNode;
  className?: string;
}

export function Accordion({
  title,
  subtitle,
  defaultOpen = false,
  open: controlledOpen,
  onToggle,
  children,
  className,
}: AccordionProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const bodyRef = useRef<HTMLDivElement>(null);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const handleToggle = () => {
    if (onToggle) onToggle();
    else setInternalOpen((v) => !v);
  };

  useGSAP(
    () => {
      const el = bodyRef.current;
      if (!el) return;
      if (isMotionReduced()) {
        gsap.set(el, {
          height: isOpen ? 'auto' : 0,
          opacity: isOpen ? 1 : 0,
          display: isOpen ? 'block' : 'none',
        });
        return;
      }
      if (isOpen) {
        gsap.set(el, { display: 'block', overflow: 'hidden' });
        gsap.fromTo(
          el,
          { height: 0, opacity: 0 },
          {
            height: 'auto',
            opacity: 1,
            duration: 0.48,
            ease: EASE.royal,
            clearProps: 'height,overflow',
          },
        );
      } else {
        gsap.to(el, {
          height: 0,
          opacity: 0,
          duration: 0.32,
          ease: EASE.ui,
          overflow: 'hidden',
          onComplete: () => {
            if (bodyRef.current) gsap.set(bodyRef.current, { display: 'none' });
          },
        });
      }
    },
    { dependencies: [isOpen] },
  );

  return (
    <div
      className={cn(
        'rounded-2xl border border-[#E5E7EB] bg-white transition-shadow',
        isOpen && 'card-shadow',
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        data-haptic="select"
        onClick={handleToggle}
        className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400]"
      >
        <div className="min-w-0 flex-1">
          <div className="text-base font-bold tracking-tight text-[#101828]">{title}</div>
          {subtitle && <div className="mt-0.5 text-sm text-[#6B7280]">{subtitle}</div>}
        </div>
        <ChevronDown
          className={cn(
            'h-5 w-5 shrink-0 text-[#6B7280] transition-transform duration-300',
            isOpen && 'rotate-180 text-[#101828]',
          )}
        />
      </button>

      <div ref={bodyRef} style={{ display: isOpen ? 'block' : 'none' }}>
        <div className="border-t border-[#E5E7EB] px-5 py-5">{children}</div>
      </div>
    </div>
  );
}
