import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mic, Sparkles } from 'lucide-react';
import { getCoverageStats, getTopicCompletion } from '../../lib/selectors';
import { part1Topics, part2Categories, part3Topics } from '../../data';
import { useProgress } from '../../store/useProgress';
import { revealLines, setupScrollBatches, useGSAP } from '../../lib/motion';
import { ContinueCard } from './ContinueCard';
import { StatsStrip } from './StatsStrip';
import { DailyChallenge } from './DailyChallenge';
import { ProgressRing } from '../ui/ProgressRing';

export function HomeScreenMobile() {
  const stats = getCoverageStats();
  const practised = useProgress((s) => s.practised);
  const lastContinue = useProgress((s) => s.lastContinue);
  const vocabLearnedCount = useProgress((s) => s.vocabLearned.length);
  const rootRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const cleanupLines = revealLines(headlineRef.current, { delay: 0.05 });
      const cleanupBatch = setupScrollBatches(rootRef.current, '[data-reveal]');
      return () => {
        cleanupLines();
        cleanupBatch();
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
    { num: '01', title: 'Part 1', sub: `${stats.part1Topics} topics`, pct: p1Completion.percent, to: '/speaking/part-1' },
    { num: '02', title: 'Part 2', sub: `${stats.part2Cards} cards`, pct: p2Completion.percent, to: '/speaking/part-2' },
    { num: '03', title: 'Part 3', sub: `${stats.part3Topics} topics`, pct: p3Completion.percent, to: '/speaking/part-3' },
    { num: '04', title: 'Vocab', sub: `${stats.totalVocabWords} pairs`, pct: vocabPct, to: '/vocabulary' },
  ];

  return (
    <div ref={rootRef} className="space-y-6">
      <section className="rounded-3xl bg-white p-5 inner-highlight card-shadow">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
          IELTS Speaking Studio
        </p>
        <h1
          ref={headlineRef}
          className="mt-2 text-3xl font-extrabold leading-[1.15] tracking-[-0.03em] text-[#101828]"
        >
          Speak fluently to{' '}
          <span className="marker-highlight whitespace-nowrap">Band 8+</span>.
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#6B7280]">
          Think → Speak → Learn across {stats.totalPrompts.toLocaleString()} authentic IELTS prompts
          with Bengali meanings.
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            to="/speaking/part-1"
            data-haptic="select"
            className={
              lastContinue
                ? 'inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#101828] px-5 text-sm font-extrabold text-white'
                : 'inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#FFD400] px-5 text-sm font-extrabold text-[#101828]'
            }
          >
            <Mic className={lastContinue ? 'h-4 w-4 text-[#FFD400]' : 'h-4 w-4'} />
            <span>Start Speaking Practice</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            to="/speaking/mock-test"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#FAFAFA] px-5 text-sm font-bold text-[#101828]"
          >
            <Sparkles className="h-4 w-4" />
            <span>14-Min Mock Test</span>
          </Link>
        </div>
      </section>

      <ContinueCard />

      <section className="grid grid-cols-2 gap-3">
        {tiles.map((t) => (
          <Link
            key={t.num}
            to={t.to}
            data-reveal
            className="flex flex-col justify-between rounded-3xl bg-white p-4 inner-highlight card-shadow"
          >
            <div className="flex items-center justify-between">
              <span className="text-lg font-extrabold text-[#101828]/25">{t.num}</span>
              <ProgressRing progress={t.pct / 100} size={38} strokeWidth={4} label={`${t.pct}%`} />
            </div>
            <div className="mt-3">
              <h2 className="text-base font-extrabold text-[#101828]">{t.title}</h2>
              <p className="text-xs font-semibold text-[#6B7280]">{t.sub}</p>
            </div>
          </Link>
        ))}
      </section>

      <StatsStrip />
      <DailyChallenge />
    </div>
  );
}

export default HomeScreenMobile;
