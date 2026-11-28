import { Link, useParams } from 'react-router-dom';
import { getQuestionNavContext, getQuestionPromptModel } from '../lib/selectors';
import {
  buildBreadcrumbListJsonLd,
  buildLearningResourceJsonLd,
  getSiteUrl,
} from '../lib/seo';
import { PageTransition } from '../components/layout/PageTransition';
import { QuestionScreen } from '../components/speaking/QuestionScreen';
import { SeoHead } from '../components/seo/SeoHead';

export function Part1QuestionPage() {
  const { topic: topicSlug = '', questionId = '' } = useParams();
  const decodedId = decodeURIComponent(questionId);
  const siteUrl = getSiteUrl();

  const prompt = getQuestionPromptModel('part-1', topicSlug, decodedId);
  const navContext = getQuestionNavContext({
    part: 'part-1',
    topicSlug,
    itemId: decodedId,
  });

  if (!prompt || !navContext) {
    return (
      <PageTransition>
        <SeoHead
          title="Question Not Found"
          description="The requested IELTS Speaking question could not be found."
          path={`/speaking/part-1/${topicSlug}`}
          noindex
        />
        <div className="rounded-3xl bg-white p-8 text-center card-shadow">
          <h1 className="text-2xl font-extrabold text-[#101828]">Question Not Found</h1>
          <Link
            to="/speaking/part-1"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[#101828] px-5 text-sm font-bold text-white"
          >
            Browse Part 1 Topics
          </Link>
        </div>
      </PageTransition>
    );
  }

  const routePath = `/speaking/part-1/${topicSlug}/${encodeURIComponent(prompt.id)}`;

  return (
    <PageTransition key={prompt.id} directional>
      <SeoHead
        title={`${prompt.promptText} · ${prompt.topicTitle}`}
        description={`IELTS Speaking Part 1 (${prompt.topicTitle}): "${prompt.promptText}" Practice Think → Speak → Learn with Band 6 to Band 8 model answers.`}
        path={routePath}
        jsonLd={[
          buildBreadcrumbListJsonLd(siteUrl, [
            { name: 'Home', path: '/' },
            { name: 'Part 1', path: '/speaking/part-1' },
            { name: prompt.topicTitle, path: prompt.topicRoute },
            { name: `Q${navContext.index + 1}`, path: routePath },
          ]),
          buildLearningResourceJsonLd(siteUrl, {
            name: prompt.promptText,
            description: `IELTS Part 1 Question (${prompt.topicTitle})`,
            path: routePath,
            learningResourceType: 'Practice Problem',
            about: prompt.topicTitle,
          }),
        ]}
      />
      <QuestionScreen prompt={prompt} navContext={navContext} />
    </PageTransition>
  );
}
