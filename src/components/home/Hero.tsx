import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mic, Sparkles } from 'lucide-react';
import { getCoverageStats } from '../../lib/selectors';
import { revealLines, setupMagneticElement, useGSAP } from '../../lib/motion';
import { UpgradeMorph } from './UpgradeMorph';

export function Hero() {
  const stats = getCoverageStats();
  const rootRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const cleanupLines = revealLines(headlineRef.current, { delay: 0.06 });
      const cleanupMag = setupMagneticElement(ctaRef.current, 0.22);
      return () => {
        cleanupLines();
        cleanupMag();
      };
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="relative py-4 sm:py-8">
      <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Speaking Practice Studio · Built for Bangladeshi Learners
          </p>

          <h1
            ref={headlineRef}
            className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] text-[#101828] sm:text-5xl lg:text-[3.5rem]"
          >
            Speak fluently. Upgrade{' '}
            <span className="marker-highlight">every sentence</span> to Band 8+.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#6B7280] sm:text-lg">
            Practice all {stats.totalPrompts.toLocaleString()} authentic IELTS Speaking Part 1,
            Part 2, and Part 3 questions alongside {stats.totalVocabWords} Band 6 → Band 8
            vocabulary upgrades with clear Bengali meanings.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              ref={ctaRef}
              to="/speaking/part-1"
              data-haptic="select"
              className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full bg-[#101828] px-6 py-3 text-sm font-extrabold text-white transition-colors hover:bg-[#344054] active:bg-[#0A0A0A]"
            >
              <Mic className="h-4 w-4 text-[#FFD400]" />
              <span>Start Part 1 Practice</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/speaking/mock-test"
              className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full border border-[#E5E7EB] bg-white px-6 py-3 text-sm font-extrabold text-[#101828] transition-colors hover:border-[#101828] hover:bg-[#FFD400]"
            >
              <Sparkles className="h-4 w-4" />
              <span>Run 14-Min Mock Test</span>
            </Link>
          </div>

          <p className="mt-6 text-xs font-bold text-[#6B7280]">
            {stats.part1Topics} Part 1 topics · {stats.part2Cards} Cue Cards ·{' '}
            {stats.part3Topics} Part 3 discussions · {stats.totalReady} model answers ready
          </p>
        </div>

        <UpgradeMorph />
      </div>
    </section>
  );
}
