import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { part1Topics, part2Categories, part3Topics } from '../data';
import { getCoverageStats } from '../lib/selectors';
import { buildSpeakingHubSeo } from '../lib/seo';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { Tabs } from '../components/ui/Tabs';
import { SeoHead } from '../components/seo/SeoHead';

type HubTab = 'part-1' | 'part-2' | 'part-3' | 'mock-test';

export function SpeakingHubPage() {
  const seo = buildSpeakingHubSeo();
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const tab: HubTab =
    rawTab === 'part-2' || rawTab === 'part-3' || rawTab === 'mock-test' ? rawTab : 'part-1';

  const stats = getCoverageStats();

  const setTab = (next: HubTab) => {
    setParams({ tab: next }, { replace: true });
  };

  return (
    <PageTransition>
      <SeoHead {...seo} />
      <Breadcrumbs items={[{ label: 'Speaking' }]} />

      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Speaking Practice Hub
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#101828] sm:text-4xl">
            IELTS Speaking Studio
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#6B7280] sm:text-base">
            {stats.totalPrompts.toLocaleString()} authentic IELTS Speaking questions & cue cards ·{' '}
            {stats.totalReady} full Band 6 → Band 8 model answers ready · Voice recording & timers on
            every prompt.
          </p>
        </div>

        <Tabs
          layoutId="speaking-hub-tabs"
          value={tab}
          onChange={setTab}
          options={[
            { id: 'part-1', label: 'Part 1', count: stats.part1Topics },
            { id: 'part-2', label: 'Part 2', count: stats.part2Cards },
            { id: 'part-3', label: 'Part 3', count: stats.part3Topics },
            { id: 'mock-test', label: 'Mock Test' },
          ]}
        />
      </div>

      {tab === 'part-1' && (
        <section className="mt-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#101828]">
              Featured Part 1 Topics ({stats.part1Ready}/{stats.part1Questions} answers ready)
            </h2>
            <Link
              to="/speaking/part-1"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#101828] underline decoration-[#FFD400] decoration-2 underline-offset-4"
            >
              <span>Browse all {stats.part1Topics} topics</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {part1Topics
              .filter((t) => t.questions.some((q) => q.status === 'ready'))
              .map((t) => {
                const readyCount = t.questions.filter((q) => q.status === 'ready').length;
                return (
                  <Link
                    key={t.id}
                    to={`/speaking/part-1/${t.slug}`}
                    className="group rounded-2xl bg-white p-5 card-shadow transition-transform hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[#6B7280]">
                      <span>{t.questions.length} questions</span>
                      <span className="inline-flex items-center gap-1 text-[#12B76A]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {readyCount} ready
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-extrabold text-[#101828] group-hover:underline">
                      {t.topic}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-xs text-[#6B7280]">{t.questions[0]?.q}</p>
                  </Link>
                );
              })}
          </div>
        </section>
      )}

      {tab === 'part-2' && (
        <section className="mt-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#101828]">
              Part 2 Cue Card Categories ({stats.part2Ready}/{stats.part2Cards} cards ready)
            </h2>
            <Link
              to="/speaking/part-2"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#101828] underline decoration-[#FFD400] decoration-2 underline-offset-4"
            >
              <span>Browse all {stats.part2Cards} cue cards</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {part2Categories.map((cat) => {
              const readyCount = cat.cards.filter((c) => c.status === 'ready').length;
              return (
                <Link
                  key={cat.id}
                  to={`/speaking/part-2/${cat.slug}`}
                  className="group rounded-2xl bg-white p-5 card-shadow transition-transform hover:-translate-y-0.5"
                >
                  <p className="text-xs font-bold text-[#6B7280]">
                    {cat.cards.length} cue cards · {readyCount} ready
                  </p>
                  <h3 className="mt-2 text-xl font-extrabold text-[#101828] group-hover:underline">
                    {cat.category}
                  </h3>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'part-3' && (
        <section className="mt-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#101828]">
              Featured Part 3 Topics ({stats.part3Ready}/{stats.part3Questions} answers ready)
            </h2>
            <Link
              to="/speaking/part-3"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#101828] underline decoration-[#FFD400] decoration-2 underline-offset-4"
            >
              <span>Browse all {stats.part3Topics} topics</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {part3Topics
              .filter((t) => t.questions.some((q) => q.status === 'ready'))
              .map((t) => {
                const readyCount = t.questions.filter((q) => q.status === 'ready').length;
                return (
                  <Link
                    key={t.id}
                    to={`/speaking/part-3/${t.slug}`}
                    className="group rounded-2xl bg-white p-5 card-shadow transition-transform hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[#6B7280]">
                      <span>{t.questions.length} questions</span>
                      <span className="inline-flex items-center gap-1 text-[#12B76A]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {readyCount} ready
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-extrabold text-[#101828] group-hover:underline">
                      {t.topic}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-xs text-[#6B7280]">{t.questions[0]?.q}</p>
                  </Link>
                );
              })}
          </div>
        </section>
      )}

      {tab === 'mock-test' && (
        <section className="mt-8 rounded-3xl border border-[#E5E7EB] bg-white p-7 card-shadow">
          <div className="max-w-2xl">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
              Full Exam Simulation
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#101828]">
              11–14 Minute IELTS Speaking Mock Test
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
              Simulate the real examiner flow: Part 1 warm-up (4 questions) → Part 2 Cue Card
              (1-minute prep + 2-minute timed long turn) → Part 3 linked follow-up discussions →
              Band self-check summary.
            </p>
            <Link
              to="/speaking/mock-test"
              className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#101828] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#344054]"
            >
              <Sparkles className="h-4 w-4 text-[#FFD400]" />
              <span>Launch Mock Exam Runner</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}
    </PageTransition>
  );
}
