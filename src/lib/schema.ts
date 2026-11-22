import { z } from 'zod';

export const HighlightSchema = z.object({
  phrase: z.string().min(1),
  bn: z.string().min(1),
  band6alt: z.string().optional(),
});

export const AnswerStatusSchema = z.enum(['ready', 'pending']);

export const SpeakingQuestionSchema = z.object({
  id: z.string().min(1),
  q: z.string().min(1),
  status: AnswerStatusSchema,
  band6: z.string().nullable().optional(),
  band8: z.string().nullable().optional(),
  highlights: z.array(HighlightSchema).default([]),
  structure: z.array(z.string()).default([]),
  tipBn: z.string().optional(),
  vocabTopics: z.array(z.string()).default([]),
});

export const Part1TopicSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  topic: z.string().min(1),
  vocabTopics: z.array(z.string()).default([]),
  questions: z.array(SpeakingQuestionSchema).min(1),
});

export const Part1DatasetSchema = z.array(Part1TopicSchema).min(1);

export const CueCardSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  subtopic: z.string().min(1),
  title: z.string().min(1),
  prompt: z.string().min(1),
  bullets: z.array(z.string()).default([]),
  closing: z.string().default(''),
  status: AnswerStatusSchema,
  band6: z.string().nullable().optional(),
  band8: z.string().nullable().optional(),
  highlights: z.array(HighlightSchema).default([]),
  structure: z.array(z.string()).default([]),
  tipBn: z.string().optional(),
  vocabTopics: z.array(z.string()).default([]),
  relatedPart3: z.array(z.string()).default([]),
});

export const Part2CategorySchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  category: z.string().min(1),
  cards: z.array(CueCardSchema).min(1),
});

export const Part2DatasetSchema = z.array(Part2CategorySchema).min(1);

export const Part3TopicSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  topic: z.string().min(1),
  vocabTopics: z.array(z.string()).default([]),
  questions: z.array(SpeakingQuestionSchema).min(1),
});

export const Part3DatasetSchema = z.array(Part3TopicSchema).min(1);

// Core vocabulary uses `meaning` strictly (never `balancing`)
export const CoreVocabEntrySchema = z
  .object({
    meaning: z.string().min(1),
    b6: z.string().min(1),
    b8: z.string().min(1),
  })
  .strict();

export const CoreVocabTopicSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  topic: z.string().min(1),
  words: z.array(CoreVocabEntrySchema).length(20),
});

export const CoreVocabDatasetSchema = z.array(CoreVocabTopicSchema).length(14);

export const SpeakingVocabItemSchema = z.object({
  meaning: z.string().min(1),
  b6: z.string().min(1),
  b8: z.string().min(1),
  example: z.string().optional(),
});

export const SpeakingVocabCategorySchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  topic: z.string().min(1),
  words: z.array(SpeakingVocabItemSchema).min(12),
});

export const SpeakingVocabDatasetSchema = z.array(SpeakingVocabCategorySchema).min(10);

export const SpeakingAnswerPatchSchema = z.object({
  band6: z.string().min(1),
  band8: z.string().min(1),
  highlights: z.array(HighlightSchema).default([]),
  tipBn: z.string().optional(),
});

export const SpeakingBatchSchema = z.object({
  part1: z.record(z.string(), SpeakingAnswerPatchSchema).optional(),
  part2: z.record(z.string(), SpeakingAnswerPatchSchema).optional(),
  part3: z.record(z.string(), SpeakingAnswerPatchSchema).optional(),
});
