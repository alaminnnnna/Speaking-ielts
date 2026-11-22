import rawPart1 from './part1.json';
import rawPart2 from './part2.json';
import rawPart3 from './part3.json';
import rawVocab from './vocab.json';
import rawSpeakingVocab from './vocab-speaking.json';
import type {
  CoreVocabTopic,
  Part1Topic,
  Part2Category,
  Part3Topic,
  SpeakingVocabCategory,
} from '../lib/types';

export const part1Topics = rawPart1 as Part1Topic[];
export const part2Categories = rawPart2 as Part2Category[];
export const part3Topics = rawPart3 as Part3Topic[];
export const coreVocabTopics = rawVocab as CoreVocabTopic[];
export const speakingVocabCategories = rawSpeakingVocab as SpeakingVocabCategory[];
