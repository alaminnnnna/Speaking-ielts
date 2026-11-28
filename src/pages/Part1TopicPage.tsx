import { useEffect } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Play } from 'lucide-react';
import { getPart1TopicBySlug, getTopicCompletion } from '../lib/selectors';
import { buildPart1TopicSeo } from '../lib/seo';
import { useProgress } from '../store/useProgress';
import { prefetchQuestionModules } from '../lib/prefetch';
import { useViewport } from '../hooks/useViewport';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { ProgressRing } from '../components/ui/ProgressRing';
import { SeoHead } from '../components/seo/SeoHead';

export function Part1TopicPage() {
  const { topic: topicSlug = '' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isDesktop } = useViewport();
  const deepLinkedQ = searchParams.get('q');

  const topic = getPart1TopicBySlug(topicSlug);
  const practised = useProgress((s) => s.practised);
  const lastVisited = useProgress((s) =>
    topic ? s.lastVisitedByTopic[`part-1:${topic.slug}`] : undefined,
  );

  // Support legacy ?q= query links by redirecting to dedicated question route
  useEffect(() => {
    if (topic && deepLinkedQ && topic.questions.some((q) => q.id === deepLinkedQ)) {
      navigate(`/speaking/part-1/${topic.slug}/${encodeURIComponent(deepLinkedQ)}`, {
        replace: true,
      });
    }
  }, [topic, deepLinkedQ, navigate]);

  useEffect(() => {
    if (topic) prefetchQuestionModules(isDesktop);
  }, [topic, isDesktop]);

  if (!topic) {
    return (
      <PageTransition>
        <SeoHead
          title="Topic Not Found"
          description="The requested IELTS Speaking Part 1 topic was not found."
          path={`/speaking/part-1/${topicSlug}`}
          noindex
        />
        <div className="rounded-3xl bg-white p-8 text-center card-shadow">
          <h1 className="text-2xl font-extrabold text-[#101828]">Part 1 Topic Not Found</h1>
          <Link
            to="/speaking/part-1"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[#101828] px-5 text-sm font-bold text-white"
          >
            Back to Part 1 Topics
          </Link>
        </div>
      </PageTransition>
    );
  }

  const completion = getTopicCompletion(
    topic.questions.map((q) => q.id),
    practised,
  );
  const readyCount = topic.questions.filter((q) => q.status === 'ready').length;
  const startId =
    lastVisited && topic.questions.some((q) => q.id === lastVisited)
      ? lastVisited
      : topic.questions[0]?.id;
  const startIndex = topic.questions.findIndex((q) => q.id === startId);

  const seo = buildPart1TopicSeo(topic);

  return (
    <PageTransition flipTargetSelector="[data-flip-target='topic-title']">
      <SeoHead {...seo} />
      <Breadcrumbs
        items={[
          { label: 'Speaking', to: '/speaking' },
          { label: 'Part 1', to: '/speaking/part-1' },
          { label: topic.topic },
        ]}
      />

      {/* Clean Topic Overview Card */}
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
                Part 1 Interview · {topic.questions.length} questions · {readyCount} Band 8 ready
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#101828] sm:text-3xl">
                {topic.topic}
              </h1>
            </div>
          </div>

          {startId && (
            <Link
              to={`/speaking/part-1/${topic.slug}/${encodeURIComponent(startId)}`}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-6 text-sm font-extrabold text-[#101828] transition-colors hover:bg-[#f2c800]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>
                {lastVisited && startIndex > 0
                  ? `Continue from Q${startIndex + 1}`
                  : 'Start practice'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </section>

      {/* Scannable Question List */}
      <section className="mt-6 space-y-2.5">
        {topic.questions.map((q, idx) => {
          const done = practised.includes(q.id);
          return (
            <Link
              key={q.id}
              to={`/speaking/part-1/${topic.slug}/${encodeURIComponent(q.id)}`}
              className="perf-list-item perf-card group flex min-h-[68px] items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 card-shadow transition-transform hover:-translate-y-0.5"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <span className="mt-0.5 text-xs font-extrabold tabular-nums text-[#6B7280]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[#101828] group-hover:underline sm:text-base">
                    {q.q}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#6B7280]">
                    {q.status === 'ready' ? 'Band 8 Model Ready' : 'Prompt Practice'}
                    {done ? ' · Practised' : ''}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {done && <CheckCircle2 className="h-4 w-4 text-[#12B76A]" />}
                <ArrowRight className="h-4 w-4 text-[#6B7280] transition-transform group-hover:translate-x-1 group-hover:text-[#101828]" />
              </div>
            </Link>
          );
        })}
      </section>
    </PageTransition>
  );
}
