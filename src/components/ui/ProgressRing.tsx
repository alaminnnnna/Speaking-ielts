import { useRef } from 'react';
import { EASE, gsap, isMotionReduced, useGSAP } from '../../lib/motion';

interface ProgressRingProps {
  progress: number; // 0..1
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  accentColor?: string;
}

export function ProgressRing({
  progress,
  size = 96,
  strokeWidth = 7,
  label,
  sublabel,
  accentColor = '#FFD400',
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - clamped);
  const arcRef = useRef<SVGCircleElement>(null);

  useGSAP(
    () => {
      const arc = arcRef.current;
      if (!arc) return;
      if (isMotionReduced()) {
        gsap.set(arc, { strokeDashoffset: targetOffset });
        return;
      }
      gsap.to(arc, {
        strokeDashoffset: targetOffset,
        duration: 0.9,
        ease: EASE.royal,
      });
    },
    { dependencies: [targetOffset] },
  );

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
        />
        <circle
          ref={arcRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
      </svg>
      {(label || sublabel) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {label && (
            <span className="text-base font-extrabold tabular-nums tracking-tight text-[#101828]">
              {label}
            </span>
          )}
          {sublabel && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
              {sublabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
