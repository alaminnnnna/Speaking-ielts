import { Link, useParams } from 'react-router-dom';
import { getQuestionNavContext, getQuestionPromptModel } from '../lib/selectors';
import { usePageTitle } from '../hooks/usePageTitle';
import { PageTransition } from '../components/layout/PageTransition';
import { QuestionScreen } from '../components/speaking/QuestionScreen';

export function Part1QuestionPage() {
  const { topic: topicSlug = '', questionId = '' } = useParams();
  const decodedId = decodeURIComponent(questionId);

  const prompt = getQuestionPromptModel('part-1', topicSlug, decodedId);
  const navContext = getQuestionNavContext({
    part: 'part-1',
    topicSlug,
    itemId: decodedId,
  });

  usePageTitle(
    prompt
      ? `${prompt.promptText.slice(0, 48)} · ${prompt.topicTitle}`
      : 'Question Not Found',
  );

  if (!prompt || !navContext) {
    return (
      <PageTransition>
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

  return (
    <PageTransition key={prompt.id} directional>
      <QuestionScreen prompt={prompt} navContext={navContext} />
    </PageTransition>
  );
}
