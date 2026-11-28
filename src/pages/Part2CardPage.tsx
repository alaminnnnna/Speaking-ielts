import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  getCueCardById,
  getPart2CardInCategory,
  getQuestionNavContext,
  getQuestionPromptModel,
  getRelatedPart3Questions,
} from '../lib/selectors';
import { buildPart2CardSeo } from '../lib/seo';
import { PageTransition } from '../components/layout/PageTransition';
import { QuestionScreen } from '../components/speaking/QuestionScreen';
import { SeoHead } from '../components/seo/SeoHead';

export function LegacyCueCardRedirect() {
  const { id = '' } = useParams();
  const match = getCueCardById(decodeURIComponent(id));
  if (!match) {
    return <Navigate to="/speaking/part-2" replace />;
  }
  return (
    <Navigate
      to={`/speaking/part-2/${match.category.slug}/${encodeURIComponent(match.card.id)}`}
      replace
    />
  );
}

export function Part2CardPage() {
  const { category: catSlug = '', cardId = '' } = useParams();
  const decodedId = decodeURIComponent(cardId);

  const match = getPart2CardInCategory(catSlug, decodedId);
  const prompt = getQuestionPromptModel('part-2', catSlug, decodedId);
  const navContext = getQuestionNavContext({
    part: 'part-2',
    topicSlug: catSlug,
    itemId: decodedId,
  });

  if (!match || !prompt || !navContext) {
    return (
      <PageTransition>
        <SeoHead
          title="Cue Card Not Found"
          description="The requested IELTS Speaking Part 2 Cue Card could not be found."
          path={`/speaking/part-2/${catSlug}`}
          noindex
        />
        <div className="rounded-3xl bg-white p-8 text-center card-shadow">
          <h1 className="text-2xl font-extrabold text-[#101828]">Cue Card Not Found</h1>
          <Link
            to="/speaking/part-2"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[#101828] px-5 text-sm font-bold text-white"
          >
            Browse Part 2 Categories
          </Link>
        </div>
      </PageTransition>
    );
  }

  const relatedPart3 = getRelatedPart3Questions(match.card);
  const seo = buildPart2CardSeo(match.category.category, match.category.slug, match.card);

  return (
    <PageTransition key={prompt.id} directional>
      <SeoHead {...seo} />
      <div className="space-y-8">
        <QuestionScreen prompt={prompt} navContext={navContext} />

        {relatedPart3.length > 0 && (
          <section className="rounded-3xl bg-white p-6 card-shadow">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                  Examiner Follow-Up
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-[#101828]">
                  Related Part 3 Discussion Questions
                </h2>
              </div>
              <Link
                to={`/speaking/part-3/${relatedPart3[0].topic.slug}`}
                className="inline-flex items-center gap-1 text-sm font-extrabold text-[#101828] underline decoration-[#FFD400] decoration-2 underline-offset-4"
              >
                <span>Open {relatedPart3[0].topic.topic}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {relatedPart3.map(({ topic: p3Topic, question: p3Q }) => (
                <Link
                  key={p3Q.id}
                  to={`/speaking/part-3/${p3Topic.slug}/${encodeURIComponent(p3Q.id)}`}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAFAFA] px-4 py-3 text-xs font-bold text-[#101828] transition-colors hover:bg-[#FFD400]/30"
                >
                  <span className="line-clamp-2">{p3Q.q}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#6B7280]" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </PageTransition>
  );
}
