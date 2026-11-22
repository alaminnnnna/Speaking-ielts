import { useEffect } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  findSpeakingTopicsForVocabTopic,
  getVocabTopicBySlug,
} from '../lib/selectors';
import { usePageTitle } from '../hooks/usePageTitle';
import { useProgress } from '../store/useProgress';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { VocabStudy, type VocabStudyMode } from '../components/vocab/VocabStudy';

const VALID_MODES: VocabStudyMode[] = ['browse', 'flashcards', 'quiz', 'type-it'];

export function VocabularyTopicPage() {
  const { topic: topicSlug = '', mode: routeMode } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const queryMode = params.get('mode');
  const rawMode = routeMode ?? queryMode;
  const mode: VocabStudyMode = VALID_MODES.includes(rawMode as VocabStudyMode)
    ? (rawMode as VocabStudyMode)
    : 'browse';

  const cardParam = Number(params.get('card') ?? '0');
  const cardIndex = Number.isFinite(cardParam) && cardParam >= 0 ? Math.floor(cardParam) : 0;

  const resolved = getVocabTopicBySlug(topicSlug);
  const vocabScores = useProgress((s) => s.vocabScores);
  const setLastContinue = useProgress((s) => s.setLastContinue);

  usePageTitle(resolved ? `${resolved.data.topic} · Vocabulary` : 'Topic Not Found');

  useEffect(() => {
    if (!resolved) return;
    setLastContinue({
      route: `/vocabulary/${resolved.data.slug}/${mode}${cardIndex > 0 ? `?card=${cardIndex}` : ''}`,
      title: resolved.data.topic,
      subtitle: `Vocabulary · ${mode} (${resolved.data.words.length} pairs)`,
      part: 'Vocabulary',
    });
  }, [resolved, mode, cardIndex, setLastContinue]);

  if (!resolved) {
    return (
      <PageTransition>
        <div className="rounded-3xl bg-white p-8 text-center card-shadow">
          <h1 className="text-2xl font-extrabold text-[#101828]">Vocabulary Topic Not Found</h1>
          <Link
            to="/vocabulary"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[#101828] px-5 text-sm font-bold text-white"
          >
            Back to Vocabulary Lab
          </Link>
        </div>
      </PageTransition>
    );
  }

  const { data } = resolved;
  const usedInLinks = findSpeakingTopicsForVocabTopic(data.topic);
  const bestQuiz = vocabScores[data.id];

  const words = data.words.map((w, idx) => ({
    wordId: `${data.id}:${idx}`,
    meaning: w.meaning,
    b6: w.b6,
    b8: w.b8,
    example: 'example' in w ? w.example : undefined,
  }));

  const handleModeChange = (nextMode: VocabStudyMode) => {
    navigate(`/vocabulary/${data.slug}/${nextMode}`, { replace: true });
  };

  const handleCardIndexChange = (idx: number) => {
    setParams({ card: String(idx) }, { replace: true });
  };

  return (
    <PageTransition>
      <Breadcrumbs
        items={[
          { label: 'Vocabulary', to: '/vocabulary' },
          { label: data.topic },
        ]}
      />

      <VocabStudy
        topicId={data.id}
        topicSlug={data.slug}
        topicName={data.topic}
        kind={resolved.kind}
        bestQuiz={bestQuiz}
        mode={mode}
        cardIndex={cardIndex}
        words={words}
        usedInLinks={usedInLinks}
        onModeChange={handleModeChange}
        onCardIndexChange={handleCardIndexChange}
      />
    </PageTransition>
  );
}
