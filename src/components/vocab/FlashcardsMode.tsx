import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, RotateCcw, Volume2 } from 'lucide-react';
import { useProgress } from '../../store/useProgress';
import { useTTS } from '../../hooks/useTTS';
import { useHotkeys } from '../../hooks/useHotkeys';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useHaptics } from '../../hooks/useHaptics';
import { EASE, gsap, useGSAP } from '../../lib/motion';

interface FlashcardWord {
  wordId: string;
  meaning: string;
  b6: string;
  b8: string;
  example?: string;
}

export function FlashcardsMode({
  words,
  initialIndex = 0,
  onIndexChange,
}: {
  words: FlashcardWord[];
  initialIndex?: number;
  onIndexChange?: (index: number) => void;
}) {
  const safeInitial = Math.max(0, Math.min(initialIndex, Math.max(0, words.length - 1)));
  const [cursor, setCursor] = useState(safeInitial);
  const [flipped, setFlipped] = useState(false);
  const [onlyAgain, setOnlyAgain] = useState(false);
  const cardRef = useRef<HTMLButtonElement>(null);

  const vocabAgain = useProgress((s) => s.vocabAgain);
  const markVocabGotIt = useProgress((s) => s.markVocabGotIt);
  const markVocabAgain = useProgress((s) => s.markVocabAgain);
  const tts = useTTS();
  const reduced = useReducedMotion();
  const haptics = useHaptics();

  const deck = useMemo(() => {
    if (!onlyAgain) return words;
    const filtered = words.filter((w) => vocabAgain.includes(w.wordId));
    return filtered.length > 0 ? filtered : words;
  }, [words, onlyAgain, vocabAgain]);

  const activeIdx = cursor % Math.max(1, deck.length);
  const current = deck[activeIdx];

  useEffect(() => {
    setCursor(Math.max(0, Math.min(initialIndex, Math.max(0, deck.length - 1))));
    setFlipped(false);
  }, [initialIndex, deck.length]);

  useGSAP(
    () => {
      const card = cardRef.current;
      if (!card) return;
      if (reduced) {
        gsap.set(card, { rotateY: flipped ? 180 : 0 });
        return;
      }
      gsap.to(card, {
        rotateY: flipped ? 180 : 0,
        duration: 0.58,
        ease: EASE.royal,
      });
    },
    { scope: cardRef, dependencies: [flipped, reduced] },
  );

  const goNext = () => {
    const nextIdx = (activeIdx + 1) % Math.max(1, deck.length);
    setFlipped(false);
    setCursor(nextIdx);
    onIndexChange?.(nextIdx);
  };

  useHotkeys(
    (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        haptics.trigger('select', cardRef.current);
        setFlipped((v) => !v);
      } else if (e.key === 'ArrowRight' && current) {
        haptics.trigger('success');
        markVocabGotIt(current.wordId);
        goNext();
      } else if (e.key === 'ArrowLeft' && current) {
        haptics.trigger('warning');
        markVocabAgain(current.wordId);
        goNext();
      }
    },
    [current, activeIdx, deck.length, haptics],
  );

  if (!current) return null;

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#6B7280]">
        <span>
          Card {activeIdx + 1} of {deck.length} · Space to flip
        </span>
        <button
          type="button"
          data-haptic="select"
          onClick={() => {
            setOnlyAgain((v) => !v);
            setCursor(0);
            setFlipped(false);
            onIndexChange?.(0);
          }}
          className="min-h-[36px] rounded-full bg-white px-3.5 font-bold text-[#101828] inner-highlight card-shadow"
        >
          {onlyAgain
            ? 'Showing Again Queue'
            : `Again Queue (${words.filter((w) => vocabAgain.includes(w.wordId)).length})`}
        </button>
      </div>

      <div className="perspective-[1200px]">
        <button
          ref={cardRef}
          type="button"
          data-haptic="select"
          onClick={() => setFlipped((v) => !v)}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative min-h-[260px] w-full cursor-pointer rounded-3xl bg-white p-7 text-center inner-highlight card-shadow"
        >
          {!flipped ? (
            <div className="flex min-h-[200px] flex-col items-center justify-center">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                Bengali Meaning · Tap to reveal Band 8 upgrade
              </span>
              <p className="mt-4 font-bn text-3xl font-extrabold text-[#101828]">
                {current.meaning}
              </p>
              <p className="mt-4 text-sm font-semibold text-[#6B7280]">
                Band 6 baseline: <span className="text-[#101828]">{current.b6}</span>
              </p>
            </div>
          ) : (
            <div
              style={{ transform: 'rotateY(180deg)' }}
              className="flex min-h-[200px] flex-col items-center justify-center"
            >
              <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                Band 8+ Upgrade
              </span>
              <p className="mt-3 rounded-2xl bg-[#FFD400] px-5 py-2.5 text-2xl font-extrabold tracking-tight text-[#101828] sm:text-3xl">
                {current.b8}
              </p>
              <p className="mt-3 text-sm font-semibold text-[#6B7280] line-through">
                {current.b6}
              </p>
              {current.example && (
                <p className="mt-3 max-w-md text-sm italic text-[#101828]">“{current.example}”</p>
              )}
            </div>
          )}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {tts.supported && (
          <button
            type="button"
            data-haptic="tap"
            onClick={() => tts.speak(current.b8.split('/')[0].trim())}
            className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 text-xs font-bold text-[#101828] inner-highlight card-shadow"
          >
            <Volume2 className="h-4 w-4" />
            <span>Listen</span>
          </button>
        )}

        <button
          type="button"
          data-haptic="warning"
          onClick={() => {
            markVocabAgain(current.wordId);
            goNext();
          }}
          className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-white px-5 text-sm font-extrabold text-[#D92D20] inner-highlight card-shadow"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Again</span>
        </button>

        <button
          type="button"
          data-haptic="success"
          onClick={() => {
            markVocabGotIt(current.wordId);
            goNext();
          }}
          className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-6 text-sm font-extrabold text-[#101828]"
        >
          <Check className="h-4 w-4" />
          <span>Got It</span>
        </button>
      </div>
    </div>
  );
}
