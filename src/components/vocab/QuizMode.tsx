import { useMemo, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useProgress } from '../../store/useProgress';
import { useHaptics } from '../../hooks/useHaptics';
import { EASE, gsap, isMotionReduced, useGSAP } from '../../lib/motion';

interface QuizWord {
  wordId: string;
  meaning: string;
  b6: string;
  b8: string;
}

export function QuizMode({
  topicId,
  words,
}: {
  topicId: string;
  words: QuizWord[];
}) {
  const [seed, setSeed] = useState(1);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const recordQuizScore = useProgress((s) => s.recordQuizScore);
  const haptics = useHaptics();

  const questions = useMemo(() => {
    const pool = [...words];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = ((i * 7 + seed * 13) % (i + 1) + (i + 1)) % (i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picked = pool.slice(0, Math.min(10, pool.length));
    return picked.map((target, qIdx) => {
      const distractors = words
        .filter((w) => w.wordId !== target.wordId)
        .sort((a, b) => ((a.b8.length + qIdx + seed) % 7) - ((b.b8.length + qIdx) % 7))
        .slice(0, 3)
        .map((w) => w.b8);
      const options = [target.b8, ...distractors];
      const shift = (qIdx + seed) % options.length;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];
      return { target, options: rotated };
    });
  }, [words, seed]);

  const current = questions[index];

  useGSAP(
    () => {
      if (!cardRef.current || isMotionReduced()) return;
      gsap.fromTo(
        cardRef.current,
        { opacity: 0.72, y: 10 },
        { opacity: 1, y: 0, duration: 0.45, ease: EASE.royal, clearProps: 'transform,opacity' },
      );
    },
    { scope: cardRef, dependencies: [index, finished] },
  );

  const handleAnswer = (opt: string) => {
    if (selected || !current) return;
    setSelected(opt);
    const correct = opt === current.target.b8;
    haptics.trigger(correct ? 'success' : 'error');
    const nextScore = correct ? score + 1 : score;
    if (correct) setScore(nextScore);

    if (index + 1 >= questions.length) {
      const pct = Math.round((nextScore / questions.length) * 100);
      recordQuizScore(topicId, pct);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  const restart = () => {
    setSeed((s) => s + 1);
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  if (!current) return null;

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div
        ref={cardRef}
        className="mx-auto max-w-lg rounded-3xl border border-[#E5E7EB] bg-white p-8 text-center inner-highlight card-shadow"
      >
        <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
          Quiz Complete
        </p>
        <p className="mt-2 text-5xl font-extrabold tracking-tight tabular-nums text-[#101828]">
          {pct}%
        </p>
        <p className="mt-2 text-sm font-semibold text-[#6B7280]">
          You matched {score} out of {questions.length} Band 8 upgrades accurately.
        </p>
        <button
          type="button"
          data-haptic="select"
          onClick={restart}
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#101828] px-6 text-sm font-extrabold text-white hover:bg-[#344054]"
        >
          <RotateCcw className="h-4 w-4 text-[#FFD400]" />
          <span>Run New Quiz Set</span>
        </button>
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      className="mx-auto max-w-xl rounded-3xl border border-[#E5E7EB] bg-white p-6 inner-highlight card-shadow sm:p-7"
    >
      <div className="flex items-center justify-between text-xs font-bold tabular-nums text-[#6B7280]">
        <span>
          Question {index + 1} / {questions.length}
        </span>
        <span>Score: {score}</span>
      </div>

      <div className="mt-5">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
          Choose the Band 8 Upgrade for
        </p>
        <p className="mt-2 font-bn text-2xl font-extrabold text-[#101828]">
          {current.target.meaning}
        </p>
        <p className="mt-1 text-sm font-semibold text-[#6B7280]">
          Band 6 phrase: <span className="text-[#101828]">{current.target.b6}</span>
        </p>
      </div>

      <div className="mt-6 space-y-2.5">
        {current.options.map((opt) => {
          const isCorrect = opt === current.target.b8;
          const isPicked = selected === opt;
          return (
            <button
              key={opt}
              type="button"
              data-haptic="none"
              disabled={Boolean(selected)}
              onClick={() => handleAnswer(opt)}
              className={cn(
                'flex min-h-[50px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-bold transition-colors',
                !selected && 'border-[#E5E7EB] bg-[#FAFAFA] text-[#101828] hover:border-[#101828] hover:bg-[#FFD400]/25',
                selected && isCorrect && 'border-[#12B76A] bg-[#12B76A]/10 text-[#101828]',
                selected && isPicked && !isCorrect && 'border-[#D92D20] bg-[#D92D20]/10 text-[#D92D20]',
                selected && !isPicked && !isCorrect && 'border-[#E5E7EB] bg-white text-[#6B7280] opacity-70',
              )}
            >
              <span>{opt}</span>
              {selected && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#12B76A]" />}
              {selected && isPicked && !isCorrect && <XCircle className="h-4 w-4 shrink-0 text-[#D92D20]" />}
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            data-haptic="select"
            onClick={handleNext}
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#101828] px-6 text-sm font-extrabold text-white hover:bg-[#344054]"
          >
            {index + 1 >= questions.length ? 'Finish Quiz' : 'Next Question →'}
          </button>
        </div>
      )}
    </div>
  );
}
