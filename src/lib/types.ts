export type AnswerStatus = 'ready' | 'pending';

export type PracticeStep = 'think' | 'speak' | 'learn';

export interface Highlight {
  phrase: string;
  bn: string;
  band6alt?: string;
}

export interface SpeakingQuestion {
  id: string;
  q: string;
  status: AnswerStatus;
  band6?: string | null;
  band8?: string | null;
  highlights: Highlight[];
  structure: string[];
  tipBn?: string;
  vocabTopics: string[];
}

export interface Part1Topic {
  id: string;
  slug: string;
  topic: string;
  vocabTopics: string[];
  questions: SpeakingQuestion[];
}

export interface CueCard {
  id: string;
  slug: string;
  subtopic: string;
  title: string;
  prompt: string;
  bullets: string[];
  closing: string;
  status: AnswerStatus;
  band6?: string | null;
  band8?: string | null;
  highlights: Highlight[];
  structure: string[];
  tipBn?: string;
  vocabTopics: string[];
  relatedPart3: string[];
}

export interface Part2Category {
  id: string;
  slug: string;
  category: string;
  cards: CueCard[];
}

export interface Part3Topic {
  id: string;
  slug: string;
  topic: string;
  vocabTopics: string[];
  questions: SpeakingQuestion[];
}

export interface CoreVocabEntry {
  meaning: string;
  b6: string;
  b8: string;
}

export interface CoreVocabTopic {
  id: string;
  slug: string;
  topic: string;
  words: CoreVocabEntry[];
}

export interface SpeakingVocabItem {
  meaning: string;
  b6: string;
  b8: string;
  example?: string;
}

export interface SpeakingVocabCategory {
  id: string;
  slug: string;
  topic: string;
  words: SpeakingVocabItem[];
}

export interface SpeakingAnswerPatch {
  band6: string;
  band8: string;
  highlights: Highlight[];
  tipBn?: string;
}

export interface SpeakingBatch {
  part1?: Record<string, SpeakingAnswerPatch>;
  part2?: Record<string, SpeakingAnswerPatch>;
  part3?: Record<string, SpeakingAnswerPatch>;
}

export interface CustomBlankValues {
  [key: string]: string;
}

export interface LastContinueState {
  route: string;
  title: string;
  subtitle: string;
  part: 'Part 1' | 'Part 2' | 'Part 3' | 'Mock' | 'Vocabulary';
  updatedAt: number;
}

export type MockSessionStepId =
  | 'part1-1'
  | 'part1-2'
  | 'part1-3'
  | 'part1-4'
  | 'part2'
  | 'part3-1'
  | 'part3-2'
  | 'part3-3'
  | 'part3-4'
  | 'summary';

export interface MockSessionRecord {
  id: string;
  seed: number;
  createdAt: number;
  completedAt?: number;
  selfRating: number;
  elapsedSec: number;
  transcripts: Record<string, string>;
}

export interface QuestionPromptModel {
  id: string;
  part: 'part-1' | 'part-2' | 'part-3';
  partLabel: string;
  topicSlug: string;
  topicTitle: string;
  topicRoute: string;
  promptText: string;
  fullReadText: string;
  bullets?: string[];
  closing?: string;
  status: AnswerStatus;
  band6?: string | null;
  band8?: string | null;
  highlights: Highlight[];
  structure: string[];
  tipBn?: string;
  vocabTopics: string[];
}

export interface ProgressExportPayload {
  version: number;
  exportedAt: string;
  practised: string[];
  favourites: string[];
  vocabLearned: string[];
  vocabWeak: string[];
  vocabAgain: string[];
  vocabScores: Record<string, number>;
  notes: Record<string, string>;
  customBlanks: CustomBlankValues;
  streak: {
    count: number;
    lastDate: string | null;
  };
  mockHistory: {
    date: string;
    durationSec: number;
    p1Count: number;
    p2Id: string;
    p3Count: number;
    selfRating: number;
  }[];
}
