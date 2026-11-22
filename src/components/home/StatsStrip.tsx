import { useRef } from 'react';
import { useProgress } from '../../store/useProgress';
import { getCoverageStats } from '../../lib/selectors';
import { calculateBandEstimate } from '../../lib/utils';
import { EASE, gsap, isMotionReduced, useGSAP } from '../../lib/motion';

export function StatsStrip() {
  const practisedCount = useProgress((s) => s.practised.length);
  const vocabLearnedCount = useProgress((s) => s.vocabLearned.length);
  const streakCount = useProgress((s) => s.streak.count);
  const stats = getCoverageStats();
  const band = calculateBandEstimate(
    vocabLearnedCount,
    stats.totalVocabWords,
    practisedCount,
    stats.totalReady,
  );

  const stripRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const counters = stripRef.current?.querySelectorAll<HTMLElement>('[data-count]');
      if (!counters?.length || isMotionReduced()) return;

      counters.forEach((el) => {
        const target = Number(el.dataset.count || '0');
        const suffix = el.dataset.suffix || '';
        const decimals = Number(el.dataset.decimals || '0');
        const state = { val: 0 };
        gsap.to(state, {
          val: target,
          duration: 0.9,
          ease: EASE.royal,
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
          onUpdate: () => {
            const formatted =
              decimals > 0
                ? state.val.toFixed(decimals)
                : Math.round(state.val).toLocaleString();
            el.textContent = `${formatted}${suffix}`;
          },
        });
      });
    },
    { scope: stripRef, dependencies: [practisedCount, vocabLearnedCount, streakCount, band.band] },
  );

  const metrics = [
    {
      label: 'Prompts Practised',
      value: `${practisedCount}/${stats.totalPrompts.toLocaleString()}`,
      count: practisedCount,
      suffix: `/${stats.totalPrompts.toLocaleString()}`,
      decimals: 0,
    },
    {
      label: 'Vocab Mastered',
      value: `${vocabLearnedCount}/${stats.totalVocabWords}`,
      count: vocabLearnedCount,
      suffix: `/${stats.totalVocabWords}`,
      decimals: 0,
    },
    {
      label: 'Study Streak',
      value: `${streakCount}d`,
      count: streakCount,
      suffix: 'd',
      decimals: 0,
    },
    {
      label: 'Estimated Band',
      value: band.band,
      count: Number(band.band),
      suffix: '',
      decimals: 1,
    },
  ];

  return (
    <section ref={stripRef} className="mt-8 rounded-3xl bg-white p-5 inner-highlight card-shadow">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="px-2">
            <div
              data-count={m.count}
              data-suffix={m.suffix}
              data-decimals={m.decimals}
              className="text-xl font-extrabold tabular-nums tracking-tight text-[#101828]"
            >
              {m.value}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-[#6B7280]">{m.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
