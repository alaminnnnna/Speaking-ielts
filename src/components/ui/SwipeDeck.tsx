import { useRef, type ReactNode, type TouchEvent } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

interface SwipeDeckProps {
  enabled: boolean;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onPullDown?: () => void;
  children: ReactNode;
}

function isInteractiveStartTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest('input, textarea, select, option, audio, [data-no-swipe]'),
  );
}

export function SwipeDeck({
  enabled,
  onSwipeLeft,
  onSwipeRight,
  onPullDown,
  children,
}: SwipeDeckProps) {
  const reduced = useReducedMotion();
  const touchStartRef = useRef<{
    x: number;
    y: number;
    scrollY: number;
    time: number;
    ignored: boolean;
  } | null>(null);

  if (!enabled || reduced) {
    return <div>{children}</div>;
  }

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      scrollY: window.scrollY,
      time: Date.now(),
      ignored: isInteractiveStartTarget(e.target),
    };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || start.ignored || e.changedTouches.length !== 1) return;

    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const elapsed = Date.now() - start.time;

    // Require clear horizontal intent so diagonal/vertical page scrolling never triggers accidental navigation
    if (absX > 72 && absX > absY * 1.6 && elapsed < 700) {
      if (dx < 0) {
        onSwipeLeft?.();
      } else {
        onSwipeRight?.();
      }
      return;
    }

    // Only allow pull-down exit when starting right at the top of the page
    if (
      start.scrollY <= 2 &&
      window.scrollY <= 2 &&
      dy > 140 &&
      absY > absX * 2 &&
      elapsed < 600
    ) {
      onPullDown?.();
    }
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      className="touch-pan-y"
    >
      {children}
    </div>
  );
}

