import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { UpgradeRow } from './UpgradeRow';
import { FlashcardsMode } from './FlashcardsMode';
import { QuizMode } from './QuizMode';
import { TypeItMode } from './TypeItMode';
import type { VocabStudyMode, VocabStudyProps } from './VocabStudy.desktop';

const MODES: { id: VocabStudyMode; label: string }[] = [
  { id: 'browse', label: 'Browse' },
  { id: 'flashcards', label: 'Cards' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'type-it', label: 'Type It' },
];

export function VocabStudyMobile({
  topicId,
  topicName,
  kind,
  bestQuiz,
  mode,
  cardIndex,
  words,
  usedInLinks,
  onModeChange,
  onCardIndexChange,
}: VocabStudyProps) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
          {kind === 'core' ? 'Core Vocab' : 'Speaking Set'} · {words.length} pairs
          {bestQuiz !== undefined ? ` · Best ${bestQuiz}%` : ''}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#101828]">{topicName}</h1>
      </div>

      <div className="grid grid-cols-4 gap-1.5 rounded-full bg-white p-1 card-shadow">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onModeChange(m.id)}
            className={cn(
              'min-h-[40px] rounded-full text-xs font-extrabold transition-colors',
              mode === m.id ? 'bg-[#FFD400] text-[#101828]' : 'text-[#6B7280]',
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      {usedInLinks.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {usedInLinks.map((lnk) => (
            <Link
              key={lnk.to}
              to={lnk.to}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-white px-3 text-xs font-bold text-[#101828]"
            >
              <span>
                {lnk.part} · {lnk.label}
              </span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          ))}
        </div>
      )}

      {mode === 'browse' && (
        <div className="space-y-3">
          {words.map((w, idx) => (
            <UpgradeRow
              key={w.wordId}
              wordId={w.wordId}
              meaning={w.meaning}
              b6={w.b6}
              b8={w.b8}
              example={w.example}
              index={idx}
            />
          ))}
        </div>
      )}

      {mode === 'flashcards' && (
        <FlashcardsMode
          words={words}
          initialIndex={cardIndex}
          onIndexChange={onCardIndexChange}
        />
      )}
      {mode === 'quiz' && <QuizMode topicId={topicId} words={words} />}
      {mode === 'type-it' && <TypeItMode words={words} />}
    </div>
  );
}

export default VocabStudyMobile;
