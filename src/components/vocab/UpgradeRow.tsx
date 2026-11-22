import { useRef } from 'react';
import { Check, Flag, Volume2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useProgress } from '../../store/useProgress';
import { useTTS } from '../../hooks/useTTS';
import { sweepHighlight } from '../../lib/motion';

interface UpgradeRowProps {
  wordId: string;
  meaning: string;
  b6: string;
  b8: string;
  example?: string;
  index: number;
}

export function UpgradeRow({
  wordId,
  meaning,
  b6,
  b8,
  example,
  index,
}: UpgradeRowProps) {
  const vocabLearned = useProgress((s) => s.vocabLearned);
  const vocabWeak = useProgress((s) => s.vocabWeak);
  const toggleVocabLearned = useProgress((s) => s.toggleVocabLearned);
  const toggleVocabWeak = useProgress((s) => s.toggleVocabWeak);
  const tts = useTTS();
  const badgeRef = useRef<HTMLSpanElement>(null);

  const isLearned = vocabLearned.includes(wordId);
  const isWeak = vocabWeak.includes(wordId);

  return (
    <div
      className={cn(
        'rounded-2xl border bg-white p-4 inner-highlight transition-colors sm:p-5',
        isLearned ? 'border-[#12B76A]/50 bg-[#12B76A]/[0.02]' : 'border-[#E5E7EB]',
      )}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-baseline gap-3">
            <span className="text-xs font-extrabold tabular-nums text-[#6B7280]">
              {String(index + 1).padStart(2, '0')}
            </span>
            <p className="font-bn text-lg font-bold text-[#101828] sm:text-xl">{meaning}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pl-7">
            <span className="text-sm font-semibold text-[#6B7280] line-through decoration-[#D92D20]/60">
              {b6}
            </span>
            <span aria-hidden="true" className="text-xs font-extrabold text-[#6B7280]">
              →
            </span>
            <span
              ref={badgeRef}
              className="rounded-lg bg-[#FFD400] px-2.5 py-1 text-base font-extrabold tracking-tight text-[#101828]"
            >
              {b8}
            </span>
          </div>

          {example && (
            <p className="pl-7 text-sm italic text-[#6B7280]">“{example}”</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pl-7 sm:pl-0">
          {tts.supported && (
            <button
              type="button"
              data-haptic="tap"
              onClick={() => tts.speak(b8.split('/')[0].trim())}
              aria-label={`Pronounce ${b8}`}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-3 text-xs font-bold text-[#101828] hover:border-[#101828]"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            data-haptic="warning"
            onClick={() => toggleVocabWeak(wordId)}
            aria-pressed={isWeak}
            className={cn(
              'inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold transition-colors',
              isWeak
                ? 'border-[#D92D20] bg-[#D92D20]/10 text-[#D92D20]'
                : 'border-[#E5E7EB] bg-white text-[#6B7280] hover:text-[#101828]',
            )}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>{isWeak ? 'Weak' : 'Flag'}</span>
          </button>

          <button
            type="button"
            data-haptic={isLearned ? 'tap' : 'success'}
            onClick={() => {
              const turningOn = !isLearned;
              toggleVocabLearned(wordId);
              if (turningOn) {
                sweepHighlight(badgeRef.current);
              }
            }}
            aria-pressed={isLearned}
            className={cn(
              'inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition-colors',
              isLearned
                ? 'border-[#12B76A] bg-[#12B76A] text-white'
                : 'border-[#101828] bg-[#101828] text-white hover:bg-[#344054]',
            )}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{isLearned ? 'Learned' : 'Mark Learned'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
