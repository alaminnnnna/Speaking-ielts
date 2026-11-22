import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getCoverageStats } from '../../lib/selectors';
import { drawUnderline, setupScrollBatches, useGSAP } from '../../lib/motion';

export function QuickStartCards() {
  const stats = getCoverageStats();
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const cleanup = setupScrollBatches(sectionRef.current, '[data-reveal]');
      drawUnderline(lineRef.current, 0.2);
      return cleanup;
    },
    { scope: sectionRef },
  );

  const cards = [
    {
      num: '01',
      title: 'Part 1 · Interview',
      desc: `${stats.part1Topics} everyday topics (${stats.part1Questions} questions). Quick 2–4 sentence answers.`,
      status: `${stats.part1Ready} ready`,
      to: '/speaking/part-1',
    },
    {
      num: '02',
      title: 'Part 2 · Cue Cards',
      desc: `${stats.part2Cards} cue cards across ${stats.part2Categories} categories with 1-min prep + 2-min speak timers.`,
      status: `${stats.part2Ready} ready`,
      to: '/speaking/part-2',
    },
    {
      num: '03',
      title: 'Part 3 · Discussion',
      desc: `${stats.part3Topics} analytical topics (${stats.part3Questions} questions) built on crisp PEEL structure.`,
      status: `${stats.part3Ready} ready`,
      to: '/speaking/part-3',
    },
    {
      num: '04',
      title: 'Vocabulary Lab',
      desc: `14 core IELTS topics + 10 speaking sets (${stats.totalVocabWords} Band 6 → 8 pairs) with flashcards & quizzes.`,
      status: `${stats.totalVocabWords} pairs`,
      to: '/vocabulary',
    },
  ];

  return (
    <section ref={sectionRef} className="mt-12">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Practice Tracks
          </p>
          <h2 className="mt-1 inline-block text-2xl font-extrabold tracking-tight text-[#101828]">
            Choose where to start today
            <span
              ref={lineRef}
              aria-hidden="true"
              className="mt-1.5 block h-0.5 w-24 rounded-full bg-[#FFD400]"
            />
          </h2>
        </div>
        <Link
          to="/speaking"
          className="text-sm font-bold text-[#101828] underline decoration-[#FFD400] decoration-2 underline-offset-4 hover:text-[#344054]"
        >
          Speaking Hub
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.num} data-reveal>
            <Link
              to={c.to}
              className="group flex h-full flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-5 inner-highlight card-shadow transition-all hover:-translate-y-0.5 hover:border-[#101828]/30"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-extrabold tracking-tighter text-[#101828]/15 transition-colors group-hover:text-[#FFD400]">
                    {c.num}
                  </span>
                  <span className="text-xs font-bold text-[#6B7280]">{c.status}</span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold tracking-tight text-[#101828]">
                  {c.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6B7280]">{c.desc}</p>
              </div>

              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#101828]">
                <span>Open</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
