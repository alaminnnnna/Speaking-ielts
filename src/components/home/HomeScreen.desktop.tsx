import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mic, Sparkles } from 'lucide-react';
import { getCoverageStats, getTopicCompletion } from '../../lib/selectors';
import { getActivePerfTier } from '../../lib/perf';
import { part1Topics, part2Categories, part3Topics } from '../../data';
import { useProgress } from '../../store/useProgress';
import {
  drawUnderline,
  gsap,
  isMotionReduced,
  revealLines,
  ScrollTrigger,
  setupMagneticElement,
  setupScrollBatches,
  useGSAP,
} from '../../lib/motion';
import { UpgradeMorph } from './UpgradeMorph';
import { ContinueCard } from './ContinueCard';
import { StatsStrip } from './StatsStrip';
import { DailyChallenge } from './DailyChallenge';
import { ProgressRing } from '../ui/ProgressRing';

export function HomeScreenDesktop() {
  const stats = getCoverageStats();
  const practised = useProgress((s) => s.practised);
  const lastContinue = useProgress((s) => s.lastContinue);
  const vocabLearnedCount = useProgress((s) => s.vocabLearned.length);

  const rootRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const parallaxCardRef = useRef<HTMLDivElement>(null);
  const trackLineRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const cleanupLines = revealLines(headlineRef.current, { delay: 0.08 });
      const cleanupMagnetic = setupMagneticElement(ctaRef.current, 0.22);
      const cleanupBatch = setupScrollBatches(rootRef.current, '[data-reveal]');
      drawUnderline(trackLineRef.current, 0.28);

      let parallaxTween: gsap.core.Tween | null = null;
      if (parallaxCardRef.current && !isMotionReduced() && getActivePerfTier() === 'full') {
        parallaxTween = gsap.to(parallaxCardRef.current, {
          y: -10,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      return () => {
        cleanupLines();
        cleanupMagnetic();
        cleanupBatch();
        parallaxTween?.scrollTrigger?.kill();
        parallaxTween?.kill();
        ScrollTrigger.refresh();
      };
    },
    { scope: rootRef },
  );

  const p1Completion = getTopicCompletion(
    part1Topics.flatMap((t) => t.questions.map((q) => q.id)),
    practised,
  );
  const p2Completion = getTopicCompletion(
    part2Categories.flatMap((c) => c.cards.map((card) => card.id)),
    practised,
  );
  const p3Completion = getTopicCompletion(
    part3Topics.flatMap((t) => t.questions.map((q) => q.id)),
    practised,
  );
  const vocabPct =
    stats.totalVocabWords > 0
      ? Math.round((vocabLearnedCount / stats.totalVocabWords) * 100)
      : 0;

  const tiles = [
    {
      num: '01',
      title: 'Part 1 · Interview',
      sub: `${stats.part1Topics} topics · ${stats.part1Questions} Qs`,
      pct: p1Completion.percent,
      to: '/speaking/part-1',
    },
    {
      num: '02',
      title: 'Part 2 · Cue Cards',
      sub: `${stats.part2Categories} categories · ${stats.part2Cards} cards`,
      pct: p2Completion.percent,
      to: '/speaking/part-2',
    },
    {
      num: '03',
      title: 'Part 3 · Discussion',
      sub: `${stats.part3Topics} topics · ${stats.part3Questions} Qs`,
      pct: p3Completion.percent,
      to: '/speaking/part-3',
    },
    {
      num: '04',
      title: 'Vocabulary Lab',
      sub: `${stats.totalVocabWords} Band 6 → 8 pairs`,
      pct: vocabPct,
      to: '/vocabulary',
    },
  ];

  return (
    <div ref={rootRef}>
      {/* Hero */}
      <section className="grid items-center gap-10 py-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Speaking Practice Studio · Bangladeshi IELTS Prep
          </p>

          <h1
            ref={headlineRef}
            className="mt-4 text-5xl font-extrabold leading-[1.08] tracking-[-0.04em] text-[#101828]"
          >
            Speak fluently. Upgrade{' '}
            <span className="marker-highlight whitespace-nowrap">every sentence</span>{' '}
            <span className="whitespace-nowrap">to Band 8+.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#6B7280]">
            Think → Speak → Learn on every single prompt across {stats.totalPrompts.toLocaleString()}{' '}
            authentic IELTS Speaking questions and {stats.totalVocabWords} Band 6 → 8 upgrades.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              ref={ctaRef}
              to="/speaking/part-1"
              data-haptic="select"
              className={
                lastContinue
                  ? 'inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full bg-[#101828] px-7 text-sm font-extrabold text-white transition-colors hover:bg-[#344054]'
                  : 'inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-7 text-sm font-extrabold text-[#101828] transition-colors hover:bg-[#f2c800]'
              }
            >
              <Mic className={lastContinue ? 'h-4 w-4 text-[#FFD400]' : 'h-4 w-4'} />
              <span>Start Speaking Practice</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>

            <Link
              to="/speaking/mock-test"
              data-haptic="tap"
              className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full bg-white px-6 text-sm font-extrabold text-[#101828] inner-highlight card-shadow transition-transform hover:-translate-y-0.5 hover:bg-[#FAFAFA]"
            >
              <Sparkles className="h-4 w-4" />
              <span>Run 14-Min Mock Test</span>
            </Link>
          </div>
        </div>

        <div ref={parallaxCardRef}>
          <UpgradeMorph />
        </div>
      </section>

      <ContinueCard />

      {/* 4 Clean Practice Track Tiles */}
      <section className="mt-10">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="inline-block text-2xl font-extrabold tracking-tight text-[#101828]">
            Choose a practice track
            <span
              ref={trackLineRef}
              aria-hidden="true"
              className="mt-1.5 block h-0.5 w-24 rounded-full bg-[#FFD400]"
            />
          </h2>
          <Link
            to="/speaking"
            className="text-sm font-bold text-[#101828] underline decoration-[#FFD400] decoration-2 underline-offset-4"
          >
            Speaking Hub
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-4">
          {tiles.map((t) => (
            <Link
              key={t.num}
              to={t.to}
              data-reveal
              className="perf-card group flex flex-col justify-between rounded-3xl bg-white p-5 inner-highlight card-shadow transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-2xl font-extrabold tracking-tighter text-[#101828]/20 transition-colors group-hover:text-[#101828]">
                  {t.num}
                </span>
                <ProgressRing
                  progress={t.pct / 100}
                  size={44}
                  strokeWidth={4}
                  label={`${t.pct}%`}
                />
              </div>

              <div className="mt-5">
                <h3 className="text-base font-extrabold tracking-tight text-[#101828]">
                  {t.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#6B7280]">{t.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <StatsStrip />
      <DailyChallenge />
    </div>
  );
}

export default HomeScreenDesktop;
