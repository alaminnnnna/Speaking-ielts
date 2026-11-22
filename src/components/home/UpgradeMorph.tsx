import { useEffect, useRef, useState } from 'react';
import { EASE, gsap, isMotionReduced, sweepHighlight, useGSAP } from '../../lib/motion';

const MORPH_PAIRS = [
  { bn: 'পরিবেশ দূষণ', b6: 'Pollution', b8: 'Environmental degradation' },
  { bn: 'শান্তিপূর্ণ জায়গা', b6: 'Quiet place', b8: 'Tranquil sanctuary' },
  { bn: 'কাজের চাপ', b6: 'Busy job', b8: 'Demanding workload' },
  { bn: 'পুরনো প্রযুক্তি', b6: 'Old tech', b8: 'Obsolete systems' },
  { bn: 'সবার জন্য সমান সুযোগ', b6: 'Make it fair', b8: 'Level the playing field' },
];

export function UpgradeMorph() {
  const [index, setIndex] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (isMotionReduced()) return;
      setIndex((prev) => (prev + 1) % MORPH_PAIRS.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  useGSAP(
    () => {
      if (!bodyRef.current) return;
      if (isMotionReduced()) {
        gsap.fromTo(bodyRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2 });
        return;
      }
      gsap.fromTo(
        bodyRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.55, ease: EASE.royal, clearProps: 'transform' },
      );
      sweepHighlight(sweepRef.current, wordRef.current);
    },
    { scope: cardRef, dependencies: [index] },
  );

  const current = MORPH_PAIRS[index];

  return (
    <div
      ref={cardRef}
      className="rounded-3xl border border-[#E5E7EB] bg-white p-6 inner-highlight card-shadow"
    >
      <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
        <span>Live Lexical Upgrade</span>
        <span>Band 6 → Band 8+</span>
      </div>

      <div ref={bodyRef} className="mt-5 min-h-[124px]">
        <p className="font-bn text-lg font-bold text-[#101828]">{current.bn}</p>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="text-base font-semibold text-[#6B7280] line-through decoration-[#D92D20]/70 decoration-2">
            {current.b6}
          </span>
          <span aria-hidden="true" className="text-sm font-extrabold text-[#6B7280]">
            →
          </span>
        </div>

        <div className="mt-2 overflow-hidden">
          <span
            ref={sweepRef}
            className="inline-block rounded-xl bg-[#FFD400] px-3.5 py-1.5 text-xl font-extrabold tracking-tight text-[#101828] sm:text-2xl"
          >
            <span ref={wordRef} className="inline-block">
              {current.b8}
            </span>
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5">
        {MORPH_PAIRS.map((p, i) => (
          <button
            key={p.b8}
            type="button"
            data-haptic="select"
            aria-label={`Show example ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? 'w-6 bg-[#101828]' : 'w-2 bg-[#E5E7EB] hover:bg-[#6B7280]'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
