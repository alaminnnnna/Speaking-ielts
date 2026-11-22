import { useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { forgivingMatch } from '../../lib/utils';
import { useProgress } from '../../store/useProgress';
import { useHaptics } from '../../hooks/useHaptics';
import { EASE, gsap, isMotionReduced, useGSAP } from '../../lib/motion';

interface TypeItWord {
  wordId: string;
  meaning: string;
  b6: string;
  b8: string;
}

export function TypeItMode({ words }: { words: TypeItWord[] }) {
  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState('');
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [revealed, setRevealed] = useState(false);

  const feedbackRef = useRef<HTMLDivElement>(null);
  const markVocabGotIt = useProgress((s) => s.markVocabGotIt);
  const haptics = useHaptics();
  const current = words[index % Math.max(1, words.length)];

  useGSAP(
    () => {
      if (!feedbackRef.current || isMotionReduced()) return;
      gsap.fromTo(
        feedbackRef.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.4, ease: EASE.royal, clearProps: 'transform,opacity' },
      );
    },
    { scope: feedbackRef, dependencies: [result, revealed] },
  );

  if (!current) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!attempt.trim()) return;
    const ok = forgivingMatch(attempt, current.b8);
    setResult(ok ? 'correct' : 'wrong');
    haptics.trigger(ok ? 'success' : 'error');
    if (ok) markVocabGotIt(current.wordId);
  };

  const handleNext = () => {
    setIndex((i) => (i + 1) % words.length);
    setAttempt('');
    setResult('idle');
    setRevealed(false);
  };

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-[#E5E7EB] bg-white p-6 inner-highlight card-shadow sm:p-7">
      <div className="flex items-center justify-between text-xs font-bold tabular-nums text-[#6B7280]">
        <span>
          Type-It Recall · {(index % words.length) + 1} / {words.length}
        </span>
        <span>Accepts minor typo & slash variants</span>
      </div>

      <div className="mt-5">
        <p className="font-bn text-2xl font-extrabold text-[#101828]">{current.meaning}</p>
        <p className="mt-1 text-sm font-semibold text-[#6B7280]">
          Upgrade from Band 6: <span className="text-[#101828]">{current.b6}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <input
          type="text"
          value={attempt}
          onChange={(e) => {
            setAttempt(e.target.value);
            if (result !== 'idle') setResult('idle');
          }}
          placeholder="Type the Band 8 phrase..."
          className="min-h-[48px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 text-base font-bold text-[#101828] placeholder:font-normal placeholder:text-[#6B7280] focus:border-[#101828] focus:bg-white focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="submit"
              data-haptic="none"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#101828] px-5 text-sm font-extrabold text-white hover:bg-[#344054]"
            >
              Check Answer
            </button>
            <button
              type="button"
              data-haptic="select"
              onClick={() => setRevealed(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-4 text-xs font-bold text-[#6B7280] hover:text-[#101828]"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Hint / Reveal</span>
            </button>
          </div>

          <button
            type="button"
            data-haptic="select"
            onClick={handleNext}
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#FFD400] px-5 text-sm font-extrabold text-[#101828]"
          >
            Next →
          </button>
        </div>
      </form>

      <div ref={feedbackRef}>
        {result === 'correct' && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#12B76A]/40 bg-[#12B76A]/10 px-4 py-3 text-sm font-bold text-[#101828]">
            <CheckCircle2 className="h-4 w-4 text-[#12B76A]" />
            <span>Spot on! Target: {current.b8}</span>
          </div>
        )}

        {result === 'wrong' && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#D92D20]/40 bg-[#D92D20]/10 px-4 py-3 text-sm font-bold text-[#D92D20]">
            <XCircle className="h-4 w-4" />
            <span>Not quite — check spelling or click Hint / Reveal.</span>
          </div>
        )}

        {revealed && (
          <div className="mt-3 rounded-xl border border-[#FFD400] bg-[#FFD400]/20 px-4 py-3 text-sm font-extrabold text-[#101828]">
            Band 8 Target: {current.b8}
          </div>
        )}
      </div>
    </div>
  );
}
