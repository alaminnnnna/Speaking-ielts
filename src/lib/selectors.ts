import {
  coreVocabTopics,
  part1Topics,
  part2Categories,
  part3Topics,
  speakingVocabCategories,
} from '../data';
import type {
  CueCard,
  MockSessionStepId,
  Part1Topic,
  Part2Category,
  Part3Topic,
  QuestionPromptModel,
  SpeakingQuestion,
} from './types';

export interface CoverageStats {
  part1Topics: number;
  part1Questions: number;
  part1Ready: number;
  part2Categories: number;
  part2Cards: number;
  part2Ready: number;
  part3Topics: number;
  part3Questions: number;
  part3Ready: number;
  totalPrompts: number;
  totalReady: number;
  coreVocabTopics: number;
  coreVocabWords: number;
  speakingVocabCategories: number;
  speakingVocabWords: number;
  totalVocabWords: number;
}

export function getCoverageStats(): CoverageStats {
  const part1Questions = part1Topics.reduce((s, t) => s + t.questions.length, 0);
  const part1Ready = part1Topics.reduce(
    (s, t) => s + t.questions.filter((q) => q.status === 'ready').length,
    0,
  );
  const part2Cards = part2Categories.reduce((s, c) => s + c.cards.length, 0);
  const part2Ready = part2Categories.reduce(
    (s, c) => s + c.cards.filter((card) => card.status === 'ready').length,
    0,
  );
  const part3Questions = part3Topics.reduce((s, t) => s + t.questions.length, 0);
  const part3Ready = part3Topics.reduce(
    (s, t) => s + t.questions.filter((q) => q.status === 'ready').length,
    0,
  );
  const coreVocabWords = coreVocabTopics.reduce((s, t) => s + t.words.length, 0);
  const speakingVocabWords = speakingVocabCategories.reduce((s, c) => s + c.words.length, 0);

  return {
    part1Topics: part1Topics.length,
    part1Questions,
    part1Ready,
    part2Categories: part2Categories.length,
    part2Cards,
    part2Ready,
    part3Topics: part3Topics.length,
    part3Questions,
    part3Ready,
    totalPrompts: part1Questions + part2Cards + part3Questions,
    totalReady: part1Ready + part2Ready + part3Ready,
    coreVocabTopics: coreVocabTopics.length,
    coreVocabWords,
    speakingVocabCategories: speakingVocabCategories.length,
    speakingVocabWords,
    totalVocabWords: coreVocabWords + speakingVocabWords,
  };
}

export function getPart1TopicBySlug(slug: string): Part1Topic | undefined {
  return part1Topics.find((t) => t.slug === slug || t.id === slug);
}

export function getPart1QuestionById(
  topicSlug: string,
  questionId: string,
): { topic: Part1Topic; question: SpeakingQuestion; index: number } | undefined {
  const topic = getPart1TopicBySlug(topicSlug);
  if (!topic) return undefined;
  const index = topic.questions.findIndex((q) => q.id === questionId);
  if (index === -1) return undefined;
  return { topic, question: topic.questions[index], index };
}

export function getPart2CategoryBySlug(slug: string): Part2Category | undefined {
  return part2Categories.find((c) => c.slug === slug || c.id === slug);
}

export function getCueCardById(
  id: string,
): { category: Part2Category; card: CueCard; index: number } | undefined {
  for (const cat of part2Categories) {
    const index = cat.cards.findIndex((c) => c.id === id || c.slug === id);
    if (index !== -1) return { category: cat, card: cat.cards[index], index };
  }
  return undefined;
}

export function getPart2CardInCategory(
  categorySlug: string,
  cardId: string,
): { category: Part2Category; card: CueCard; index: number } | undefined {
  const category = getPart2CategoryBySlug(categorySlug);
  if (!category) return undefined;
  const index = category.cards.findIndex((c) => c.id === cardId || c.slug === cardId);
  if (index === -1) return undefined;
  return { category, card: category.cards[index], index };
}

export function getPart3TopicBySlug(slug: string): Part3Topic | undefined {
  return part3Topics.find((t) => t.slug === slug || t.id === slug);
}

export function getPart3QuestionById(
  topicSlug: string,
  questionId: string,
): { topic: Part3Topic; question: SpeakingQuestion; index: number } | undefined {
  const topic = getPart3TopicBySlug(topicSlug);
  if (!topic) return undefined;
  const index = topic.questions.findIndex((q) => q.id === questionId);
  if (index === -1) return undefined;
  return { topic, question: topic.questions[index], index };
}

export interface QuestionNavItem {
  id: string;
  title: string;
  to: string;
  status: 'ready' | 'pending';
  index: number;
}

export interface QuestionNavContext {
  index: number;
  total: number;
  topicRoute: string;
  topicTitle: string;
  prevTo: string;
  prevLabel: string;
  nextTo: string | null;
  nextLabel: string;
  isFirst: boolean;
  isLastInTopic: boolean;
  nextTopicTo: string | null;
  nextTopicTitle: string | null;
  items: QuestionNavItem[];
}

export function getQuestionNavContext(params: {
  part: 'part-1' | 'part-2' | 'part-3';
  topicSlug: string;
  itemId: string;
}): QuestionNavContext | null {
  const { part, topicSlug, itemId } = params;

  if (part === 'part-1') {
    const topicIdx = part1Topics.findIndex((t) => t.slug === topicSlug || t.id === topicSlug);
    if (topicIdx === -1) return null;
    const topic = part1Topics[topicIdx];
    const idx = topic.questions.findIndex((q) => q.id === itemId);
    if (idx === -1) return null;
    const total = topic.questions.length;
    const topicRoute = `/speaking/part-1/${topic.slug}`;
    const nextTopic = part1Topics[(topicIdx + 1) % part1Topics.length];
    const nextTopicFirst = nextTopic?.questions[0]
      ? `/speaking/part-1/${nextTopic.slug}/${nextTopic.questions[0].id}`
      : null;

    return {
      index: idx,
      total,
      topicRoute,
      topicTitle: topic.topic,
      prevTo: idx === 0 ? topicRoute : `/speaking/part-1/${topic.slug}/${topic.questions[idx - 1].id}`,
      prevLabel: idx === 0 ? 'Topic overview' : 'Previous',
      nextTo:
        idx < total - 1
          ? `/speaking/part-1/${topic.slug}/${topic.questions[idx + 1].id}`
          : nextTopicFirst,
      nextLabel: idx < total - 1 ? 'Next question' : `Next topic: ${nextTopic.topic}`,
      isFirst: idx === 0,
      isLastInTopic: idx === total - 1,
      nextTopicTo: nextTopicFirst,
      nextTopicTitle: nextTopic?.topic ?? null,
      items: topic.questions.map((q, qIdx) => ({
        id: q.id,
        title: q.q,
        to: `/speaking/part-1/${topic.slug}/${q.id}`,
        status: q.status,
        index: qIdx,
      })),
    };
  }

  if (part === 'part-2') {
    const catIdx = part2Categories.findIndex((c) => c.slug === topicSlug || c.id === topicSlug);
    if (catIdx === -1) return null;
    const cat = part2Categories[catIdx];
    const idx = cat.cards.findIndex((c) => c.id === itemId || c.slug === itemId);
    if (idx === -1) return null;
    const total = cat.cards.length;
    const topicRoute = `/speaking/part-2/${cat.slug}`;
    const nextCat = part2Categories[(catIdx + 1) % part2Categories.length];
    const nextCatFirst = nextCat?.cards[0]
      ? `/speaking/part-2/${nextCat.slug}/${nextCat.cards[0].id}`
      : null;

    return {
      index: idx,
      total,
      topicRoute,
      topicTitle: cat.category,
      prevTo: idx === 0 ? topicRoute : `/speaking/part-2/${cat.slug}/${cat.cards[idx - 1].id}`,
      prevLabel: idx === 0 ? 'Category overview' : 'Previous card',
      nextTo:
        idx < total - 1
          ? `/speaking/part-2/${cat.slug}/${cat.cards[idx + 1].id}`
          : nextCatFirst,
      nextLabel: idx < total - 1 ? 'Next cue card' : `Next category: ${nextCat.category}`,
      isFirst: idx === 0,
      isLastInTopic: idx === total - 1,
      nextTopicTo: nextCatFirst,
      nextTopicTitle: nextCat?.category ?? null,
      items: cat.cards.map((c, cIdx) => ({
        id: c.id,
        title: c.title,
        to: `/speaking/part-2/${cat.slug}/${c.id}`,
        status: c.status,
        index: cIdx,
      })),
    };
  }

  const topicIdx = part3Topics.findIndex((t) => t.slug === topicSlug || t.id === topicSlug);
  if (topicIdx === -1) return null;
  const topic = part3Topics[topicIdx];
  const idx = topic.questions.findIndex((q) => q.id === itemId);
  if (idx === -1) return null;
  const total = topic.questions.length;
  const topicRoute = `/speaking/part-3/${topic.slug}`;
  const nextTopic = part3Topics[(topicIdx + 1) % part3Topics.length];
  const nextTopicFirst = nextTopic?.questions[0]
    ? `/speaking/part-3/${nextTopic.slug}/${nextTopic.questions[0].id}`
    : null;

  return {
    index: idx,
    total,
    topicRoute,
    topicTitle: topic.topic,
    prevTo: idx === 0 ? topicRoute : `/speaking/part-3/${topic.slug}/${topic.questions[idx - 1].id}`,
    prevLabel: idx === 0 ? 'Topic overview' : 'Previous',
    nextTo:
      idx < total - 1
        ? `/speaking/part-3/${topic.slug}/${topic.questions[idx + 1].id}`
        : nextTopicFirst,
    nextLabel: idx < total - 1 ? 'Next question' : `Next topic: ${nextTopic.topic}`,
    isFirst: idx === 0,
    isLastInTopic: idx === total - 1,
    nextTopicTo: nextTopicFirst,
    nextTopicTitle: nextTopic?.topic ?? null,
    items: topic.questions.map((q, qIdx) => ({
      id: q.id,
      title: q.q,
      to: `/speaking/part-3/${topic.slug}/${q.id}`,
      status: q.status,
      index: qIdx,
    })),
  };
}

export function getQuestionPromptModel(
  part: 'part-1' | 'part-2' | 'part-3',
  topicSlug: string,
  itemId: string,
): QuestionPromptModel | null {
  if (part === 'part-1') {
    const found = getPart1QuestionById(topicSlug, itemId);
    if (!found) return null;
    const { topic, question } = found;
    return {
      id: question.id,
      part: 'part-1',
      partLabel: 'Part 1',
      topicSlug: topic.slug,
      topicTitle: topic.topic,
      topicRoute: `/speaking/part-1/${topic.slug}`,
      promptText: question.q,
      fullReadText: question.q,
      status: question.status,
      band6: question.band6,
      band8: question.band8,
      highlights: question.highlights,
      structure: question.structure,
      tipBn: question.tipBn,
      vocabTopics: question.vocabTopics.length > 0 ? question.vocabTopics : topic.vocabTopics,
    };
  }

  if (part === 'part-2') {
    const found = getPart2CardInCategory(topicSlug, itemId);
    if (!found) return null;
    const { category, card } = found;
    return {
      id: card.id,
      part: 'part-2',
      partLabel: 'Part 2',
      topicSlug: category.slug,
      topicTitle: category.category,
      topicRoute: `/speaking/part-2/${category.slug}`,
      promptText: card.prompt,
      fullReadText: `${card.prompt} ${card.bullets.join('. ')}. ${card.closing}`,
      bullets: card.bullets,
      closing: card.closing,
      status: card.status,
      band6: card.band6,
      band8: card.band8,
      highlights: card.highlights,
      structure: card.structure,
      tipBn: card.tipBn,
      vocabTopics: card.vocabTopics,
    };
  }

  const found = getPart3QuestionById(topicSlug, itemId);
  if (!found) return null;
  const { topic, question } = found;
  return {
    id: question.id,
    part: 'part-3',
    partLabel: 'Part 3',
    topicSlug: topic.slug,
    topicTitle: topic.topic,
    topicRoute: `/speaking/part-3/${topic.slug}`,
    promptText: question.q,
    fullReadText: question.q,
    status: question.status,
    band6: question.band6,
    band8: question.band8,
    highlights: question.highlights,
    structure: question.structure,
    tipBn: question.tipBn,
    vocabTopics: question.vocabTopics.length > 0 ? question.vocabTopics : topic.vocabTopics,
  };
}

export function getTopicCompletion(
  itemIds: string[],
  practised: string[],
): { doneCount: number; totalCount: number; percent: number } {
  const totalCount = itemIds.length;
  if (totalCount === 0) return { doneCount: 0, totalCount: 0, percent: 0 };
  const set = new Set(practised);
  const doneCount = itemIds.filter((id) => set.has(id)).length;
  return {
    doneCount,
    totalCount,
    percent: Math.round((doneCount / totalCount) * 100),
  };
}

export function getRelatedPart3Questions(
  card: CueCard,
): { topic: Part3Topic; question: SpeakingQuestion }[] {
  const results: { topic: Part3Topic; question: SpeakingQuestion }[] = [];
  const qMap = new Map<string, { topic: Part3Topic; question: SpeakingQuestion }>();
  for (const t of part3Topics) {
    for (const q of t.questions) {
      qMap.set(q.id, { topic: t, question: q });
    }
  }
  for (const id of card.relatedPart3) {
    const found = qMap.get(id);
    if (found) results.push(found);
  }
  if (results.length > 0) return results;

  const matching = part3Topics.find(
    (t) => t.topic.toLowerCase() === card.subtopic.toLowerCase(),
  );
  if (matching) {
    return matching.questions.slice(0, 4).map((q) => ({ topic: matching, question: q }));
  }
  return [];
}

export function getAllVocabPairs(): {
  id: string;
  meaning: string;
  b6: string;
  b8: string;
  topic: string;
  topicSlug: string;
  kind: 'core' | 'speaking';
  example?: string;
}[] {
  const out: {
    id: string;
    meaning: string;
    b6: string;
    b8: string;
    topic: string;
    topicSlug: string;
    kind: 'core' | 'speaking';
    example?: string;
  }[] = [];

  for (const t of coreVocabTopics) {
    t.words.forEach((w, idx) => {
      out.push({
        id: `${t.id}:${idx}`,
        meaning: w.meaning,
        b6: w.b6,
        b8: w.b8,
        topic: t.topic,
        topicSlug: t.slug,
        kind: 'core',
      });
    });
  }

  for (const c of speakingVocabCategories) {
    c.words.forEach((w, idx) => {
      out.push({
        id: `${c.id}:${idx}`,
        meaning: w.meaning,
        b6: w.b6,
        b8: w.b8,
        topic: c.topic,
        topicSlug: c.slug,
        kind: 'speaking',
        example: w.example,
      });
    });
  }

  return out;
}

export function getVocabTopicBySlug(slug: string) {
  const core = coreVocabTopics.find((t) => t.slug === slug || t.id === slug);
  if (core) return { kind: 'core' as const, data: core };
  const speaking = speakingVocabCategories.find((c) => c.slug === slug || c.id === slug);
  if (speaking) return { kind: 'speaking' as const, data: speaking };
  return undefined;
}

export interface UsedInLink {
  label: string;
  to: string;
  part: 'Part 1' | 'Part 2' | 'Part 3';
}

export function findSpeakingTopicsForVocabTopic(topicName: string): UsedInLink[] {
  const links: UsedInLink[] = [];
  const lower = topicName.toLowerCase();

  for (const t of part1Topics) {
    if (
      t.vocabTopics.some((vt) => vt.toLowerCase() === lower) ||
      t.topic.toLowerCase().includes(lower)
    ) {
      links.push({
        label: t.topic,
        to: `/speaking/part-1/${t.slug}`,
        part: 'Part 1',
      });
    }
  }

  for (const cat of part2Categories) {
    for (const card of cat.cards) {
      if (card.vocabTopics.some((vt) => vt.toLowerCase() === lower)) {
        links.push({
          label: card.title,
          to: `/speaking/part-2/${cat.slug}/${card.id}`,
          part: 'Part 2',
        });
        break;
      }
    }
  }

  for (const t of part3Topics) {
    if (
      t.vocabTopics.some((vt) => vt.toLowerCase() === lower) ||
      t.topic.toLowerCase().includes(lower)
    ) {
      links.push({
        label: t.topic,
        to: `/speaking/part-3/${t.slug}`,
        part: 'Part 3',
      });
    }
  }

  return links.slice(0, 6);
}

export function getDailyChallengeCard(dateStr = new Date().toISOString().slice(0, 10)): {
  category: Part2Category;
  card: CueCard;
} {
  const readyCards: { category: Part2Category; card: CueCard }[] = [];
  for (const cat of part2Categories) {
    for (const card of cat.cards) {
      if (card.status === 'ready') readyCards.push({ category: cat, card });
    }
  }
  const pool =
    readyCards.length > 0
      ? readyCards
      : part2Categories.flatMap((cat) => cat.cards.map((card) => ({ category: cat, card })));

  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  return pool[hash % pool.length];
}

export const MOCK_STEP_ORDER: MockSessionStepId[] = [
  'part1-1',
  'part1-2',
  'part1-3',
  'part1-4',
  'part2',
  'part3-1',
  'part3-2',
  'part3-3',
  'part3-4',
  'summary',
];

export function buildMockTestSet(seed = Date.now()): {
  part1: { topic: Part1Topic; question: SpeakingQuestion }[];
  part2: { category: Part2Category; card: CueCard };
  part3: { topic: Part3Topic; question: SpeakingQuestion }[];
} {
  const readyP1Topics = part1Topics.filter((t) => t.questions.some((q) => q.status === 'ready'));
  const p1Pool = readyP1Topics.length >= 2 ? readyP1Topics : part1Topics;
  const startIdx = Math.abs(seed) % p1Pool.length;
  const pickedP1Topics = [p1Pool[startIdx], p1Pool[(startIdx + 3) % p1Pool.length]];

  const part1: { topic: Part1Topic; question: SpeakingQuestion }[] = [];
  for (const t of pickedP1Topics) {
    const qs = t.questions.filter((q) => q.status === 'ready');
    const source = qs.length >= 2 ? qs : t.questions;
    for (const q of source.slice(0, 2)) {
      part1.push({ topic: t, question: q });
    }
  }

  const readyCards = part2Categories.flatMap((cat) =>
    cat.cards.filter((c) => c.status === 'ready').map((card) => ({ category: cat, card })),
  );
  const p2Pool =
    readyCards.length > 0
      ? readyCards
      : [{ category: part2Categories[0], card: part2Categories[0].cards[0] }];
  const part2 = p2Pool[Math.abs(seed >> 2) % p2Pool.length];

  let part3 = getRelatedPart3Questions(part2.card);
  if (part3.length < 4) {
    const fallbackTopic =
      part3Topics.find((t) => t.questions.some((q) => q.status === 'ready')) ?? part3Topics[0];
    const extra = fallbackTopic.questions.map((q) => ({ topic: fallbackTopic, question: q }));
    const existingIds = new Set(part3.map((p) => p.question.id));
    for (const item of extra) {
      if (!existingIds.has(item.question.id)) {
        part3.push(item);
        if (part3.length >= 4) break;
      }
    }
  }

  return {
    part1: part1.slice(0, 4),
    part2,
    part3: part3.slice(0, 4),
  };
}

export function getMockStepDetails(seed: number, step: MockSessionStepId) {
  const examSet = buildMockTestSet(seed);
  const stepIdx = MOCK_STEP_ORDER.indexOf(step);
  const safeIdx = stepIdx === -1 ? 0 : stepIdx;
  const currentStep = MOCK_STEP_ORDER[safeIdx];
  const prevStep = safeIdx > 0 ? MOCK_STEP_ORDER[safeIdx - 1] : null;
  const nextStep =
    safeIdx < MOCK_STEP_ORDER.length - 1 ? MOCK_STEP_ORDER[safeIdx + 1] : null;

  return {
    examSet,
    step: currentStep,
    stepIndex: safeIdx,
    totalPromptSteps: MOCK_STEP_ORDER.length - 1, // excluding summary
    prevStep,
    nextStep,
  };
}
