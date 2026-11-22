import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { UsedInLink } from '../../lib/selectors';
import { Tabs } from '../ui/Tabs';
import { UpgradeRow } from './UpgradeRow';
import { FlashcardsMode } from './FlashcardsMode';
import { QuizMode } from './QuizMode';
import { TypeItMode } from './TypeItMode';

export type VocabStudyMode = 'browse' | 'flashcards' | 'quiz' | 'type-it';

export interface VocabStudyWord {
  wordId: string;
  meaning: string;
  b6: string;
  b8: string;
  example?: string;
}

export interface VocabStudyProps {
  topicId: string;
  topicSlug: string;
  topicName: string;
  kind: 'core' | 'speaking';
  bestQuiz?: number;
  mode: VocabStudyMode;
  cardIndex: number;
  words: VocabStudyWord[];
  usedInLinks: UsedInLink[];
  onModeChange: (mode: VocabStudyMode) => void;
  onCardIndexChange: (idx: number) => void;
}

export function VocabStudyDesktop({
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            {kind === 'core' ? 'Core IELTS Vocabulary' : 'Speaking Discourse & Idioms'} ·{' '}
            {words.length} upgrades{bestQuiz !== undefined ? ` · Best quiz ${bestQuiz}%` : ''}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#101828]">
            {topicName}
          </h1>
        </div>

        <Tabs
          layoutId="vocab-mode-tabs-desktop"
          value={mode}
          onChange={onModeChange}
          options={[
            { id: 'browse', label: 'Browse' },
            { id: 'flashcards', label: 'Flashcards' },
            { id: 'quiz', label: 'Quiz' },
            { id: 'type-it', label: 'Type It' },
          ]}
        />
      </div>

      {usedInLinks.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white px-4 py-3 text-xs card-shadow">
          <span className="font-extrabold uppercase tracking-wider text-[#6B7280]">Used in:</span>
          {usedInLinks.map((lnk) => (
            <Link
              key={lnk.to}
              to={lnk.to}
              className="inline-flex items-center gap-1 rounded-full bg-[#FAFAFA] px-3 py-1 font-bold text-[#101828] hover:bg-[#FFD400]/40"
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

export default VocabStudyDesktop;
