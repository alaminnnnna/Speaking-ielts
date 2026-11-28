import { useEffect, useRef } from 'react';
import { usePerfTier } from '../../hooks/usePerfTier';

const BAR_WEIGHTS = [0.45, 0.85, 0.6, 1.0, 0.72, 0.92, 0.5, 0.78, 0.62];
const CANVAS_W = 84;
const CANVAS_H = 32;
const FRAME_INTERVAL_MS = 1000 / 30; // Strict <= 30fps ceiling

export function WaveformBar({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const perfTier = usePerfTier();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const drawBars = (timeSec: number, isAnimating: boolean) => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = '#101828';
      const barWidth = 4;
      const gap = 5;
      const totalWidth = BAR_WEIGHTS.length * barWidth + (BAR_WEIGHTS.length - 1) * gap;
      const startX = (CANVAS_W - totalWidth) / 2;

      BAR_WEIGHTS.forEach((weight, i) => {
        const ratio = isAnimating
          ? 0.25 + weight * 0.68 * (0.5 + 0.5 * Math.sin(timeSec * 5.2 + i * 0.9))
          : active
            ? 0.62
            : 0.22;
        const barH = Math.max(6, Math.round(26 * ratio));
        const x = startX + i * (barWidth + gap);
        const y = (CANVAS_H - barH) / 2;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barH, 99);
        ctx.fill();
      });
    };

    const canAnimate = active && perfTier !== 'lite';
    drawBars(0, false);

    if (!canAnimate) {
      return;
    }

    let rafId = 0;
    let lastPaint = 0;

    const tick = (now: number) => {
      if (!document.hidden && now - lastPaint >= FRAME_INTERVAL_MS) {
        lastPaint = now;
        drawBars(now / 1000, true);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [active, perfTier]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_W}
      height={CANVAS_H}
      aria-hidden="true"
      className="h-8 w-[84px] shrink-0"
    />
  );
}
