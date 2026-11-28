import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Play } from 'lucide-react';
import { getPart2CategoryBySlug, getTopicCompletion } from '../lib/selectors';
import { buildBreadcrumbListJsonLd, getSiteUrl } from '../lib/seo';
import { useProgress } from '../store/useProgress';
import { prefetchQuestionModules } from '../lib/prefetch';
import { useViewport } from '../hooks/useViewport';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { ProgressRing } from '../components/ui/ProgressRing';
import { SeoHead } from '../components/seo/SeoHead';

export function Part2CategoryListPage() {
  const { category: catSlug = '' } = useParams();
  const category = getPart2CategoryBySlug(catSlug);
  const { isDesktop } = useViewport();
  const siteUrl = getSiteUrl();
  const practised = useProgress((s) => s.practised);
  const lastVisited = useProgress((s) =>
    category ? s.lastVisitedByTopic[`part-2:${category.slug}`] : undefined,
  );

  useEffect(() => {
    if (category) prefetchQuestionModules(isDesktop);
  }, [category, isDesktop]);

  if (!category) {
    return (
      <PageTransition>
        <SeoHead
          title="Category Not Found"
          description="The requested IELTS Speaking Part 2 category could not be found."
          path={`/speaking/part-2/${catSlug}`}
          noindex
        />
        <div className="rounded-3xl bg-white p-8 text-center card-shadow">
          <h1 className="text-2xl font-extrabold text-[#101828]">Category Not Found</h1>
          <Link
            to="/speaking/part-2"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[#101828] px-5 text-sm font-bold text-white"
          >
            Back to Part 2 Categories
          </Link>
        </div>
      </PageTransition>
    );
  }

  const completion = getTopicCompletion(
    category.cards.map((c) => c.id),
    practised,
  );
  const readyCount = category.cards.filter((c) => c.status === 'ready').length;
  const startId =
    lastVisited && category.cards.some((c) => c.id === lastVisited)
      ? lastVisited
      : category.cards[0]?.id;
  const startIndex = category.cards.findIndex((c) => c.id === startId);

  return (
    <PageTransition flipTargetSelector="[data-flip-target='topic-title']">
      <SeoHead
        title={`${category.category} · Part 2`}
        description={`Practice ${category.cards.length} IELTS Speaking Part 2 Cue Cards under ${category.category} with 1-min prep + 2-min speak timers and Band 8 models.`}
        path={`/speaking/part-2/${category.slug}`}
        jsonLd={[
          buildBreadcrumbListJsonLd(siteUrl, [
            { name: 'Home', path: '/' },
            { name: 'Part 2', path: '/speaking/part-2' },
            { name: category.category, path: `/speaking/part-2/${category.slug}` },
          ]),
        ]}
      />
      <Breadcrumbs
        items={[
          { label: 'Speaking', to: '/speaking' },
          { label: 'Part 2', to: '/speaking/part-2' },
          { label: category.category },
        ]}
      />

      <section
        data-flip-target="topic-title"
        className="rounded-3xl bg-white p-6 inner-highlight card-shadow sm:p-8"
      >
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-5">
            <ProgressRing
              progress={completion.percent / 100}
              size={72}
              strokeWidth={6}
              label={`${completion.doneCount}/${completion.totalCount}`}
            />
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                Part 2 Category · {category.cards.length} cue cards · {readyCount} Band 8 ready
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#101828] sm:text-3xl">
                {category.category} Cue Cards
              </h1>
            </div>
          </div>

          {startId && (
            <Link
              to={`/speaking/part-2/${category.slug}/${encodeURIComponent(startId)}`}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-6 text-sm font-extrabold text-[#101828] transition-colors hover:bg-[#f2c800]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>
                {lastVisited && startIndex > 0
                  ? `Continue from Card ${startIndex + 1}`
                  : 'Start practice'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </section>

      <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
        {category.cards.map((card, idx) => {
          const done = practised.includes(card.id);
          return (
            <Link
              key={card.id}
              to={`/speaking/part-2/${category.slug}/${encodeURIComponent(card.id)}`}
              className="perf-list-item perf-card group flex flex-col justify-between rounded-3xl bg-white p-5 card-shadow transition-transform hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#6B7280]">
                  <span>
                    {String(idx + 1).padStart(2, '0')} · {card.subtopic}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    {done && <span className="text-[#101828]">Practised</span>}
                    {card.status === 'ready' && (
                      <span className="inline-flex items-center gap-1 text-[#12B76A]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                      </span>
                    )}
                  </span>
                </div>

                <h2 className="mt-2 text-lg font-extrabold tracking-tight text-[#101828] group-hover:underline">
                  {card.title}
                </h2>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs font-bold text-[#6B7280]">
                <span>{card.bullets.length} cue points</span>
                <ArrowRight className="h-4 w-4 text-[#101828] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </PageTransition>
  );
}
