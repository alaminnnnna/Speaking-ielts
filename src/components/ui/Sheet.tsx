import { useEffect, useRef, type ReactNode, type TouchEvent } from 'react';
import { X } from 'lucide-react';
import { useViewport } from '../../hooks/useViewport';
import { EASE, gsap, isMotionReduced, useGSAP } from '../../lib/motion';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function Sheet({ open, onClose, title, children }: SheetProps) {
  const { isDesktop } = useViewport();
  const backdropRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number; scrollTop: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useGSAP(
    () => {
      if (!open) return;
      const backdrop = backdropRef.current;
      const sheet = sheetRef.current;
      if (!backdrop || !sheet) return;
      if (isMotionReduced()) {
        gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.2 });
        gsap.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.2 });
        return;
      }
      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: EASE.ui });
      gsap.fromTo(
        sheet,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: EASE.royal, clearProps: 'transform' },
      );
    },
    { dependencies: [open] },
  );

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (isDesktop || e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      scrollTop: sheetRef.current?.scrollTop ?? 0,
    };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || isDesktop || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    const currentScrollTop = sheetRef.current?.scrollTop ?? 0;
    if (start.scrollTop <= 2 && currentScrollTop <= 2 && dy > 95 && dy > Math.abs(dx) * 1.5) {
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center lg:items-center lg:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-lenis-prevent
    >
      <div
        ref={backdropRef}
        onClick={onClose}
        className="fixed inset-0 bg-[#101828]/45 backdrop-blur-[2px]"
      />

      <div
        ref={sheetRef}
        data-lenis-prevent
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative z-10 max-h-[85dvh] w-full touch-pan-y overflow-y-auto rounded-t-3xl bg-white p-6 pb-safe inner-highlight card-shadow lg:max-w-lg lg:rounded-3xl"
      >
        {!isDesktop && (
          <div
            aria-hidden="true"
            className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E7EB]"
          />
        )}

        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="text-lg font-extrabold tracking-tight text-[#101828]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FAFAFA] text-[#101828] transition-colors hover:bg-[#FFD400]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
