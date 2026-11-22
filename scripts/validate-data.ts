import fs from 'node:fs';
import path from 'node:path';
import {
  CoreVocabDatasetSchema,
  Part1DatasetSchema,
  Part2DatasetSchema,
  Part3DatasetSchema,
  SpeakingVocabDatasetSchema,
} from '../src/lib/schema.ts';

function readJson(filename: string): unknown {
  const fullPath = path.resolve(process.cwd(), 'src/data', filename);
  return JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
}

const part1 = Part1DatasetSchema.parse(readJson('part1.json'));
const part2 = Part2DatasetSchema.parse(readJson('part2.json'));
const part3 = Part3DatasetSchema.parse(readJson('part3.json'));
const coreVocab = CoreVocabDatasetSchema.parse(readJson('vocab.json'));
const speakingVocab = SpeakingVocabDatasetSchema.parse(readJson('vocab-speaking.json'));

// Check duplicate IDs across speaking datasets
const seenIds = new Set<string>();
const duplicates: string[] = [];

for (const t of part1) {
  for (const q of t.questions) {
    if (seenIds.has(q.id)) duplicates.push(q.id);
    seenIds.add(q.id);
  }
}
for (const c of part2) {
  for (const card of c.cards) {
    if (seenIds.has(card.id)) duplicates.push(card.id);
    seenIds.add(card.id);
  }
}
for (const t of part3) {
  for (const q of t.questions) {
    if (seenIds.has(q.id)) duplicates.push(q.id);
    seenIds.add(q.id);
  }
}

if (duplicates.length > 0) {
  throw new Error(`Duplicate question/card IDs found: ${duplicates.join(', ')}`);
}

// Verify zero `balancing` remnants
const vocabStr = fs.readFileSync(path.resolve(process.cwd(), 'src/data/vocab.json'), 'utf-8');
if (vocabStr.includes('balancing')) {
  throw new Error('Core vocab.json contains forbidden `balancing` field.');
}

const p1Qs = part1.reduce((s, t) => s + t.questions.length, 0);
const p1Ready = part1.reduce((s, t) => s + t.questions.filter((q) => q.status === 'ready').length, 0);
const p2Cards = part2.reduce((s, c) => s + c.cards.length, 0);
const p2Ready = part2.reduce((s, c) => s + c.cards.filter((q) => q.status === 'ready').length, 0);
const p3Qs = part3.reduce((s, t) => s + t.questions.length, 0);
const p3Ready = part3.reduce((s, t) => s + t.questions.filter((q) => q.status === 'ready').length, 0);

console.log('Zod Data Validation Passed:');
console.log(`  Part 1: ${part1.length} topics · ${p1Ready}/${p1Qs} ready`);
console.log(`  Part 2: ${part2.length} categories · ${p2Ready}/${p2Cards} ready`);
console.log(`  Part 3: ${part3.length} topics · ${p3Ready}/${p3Qs} ready`);
console.log(`  Total Questions/Cards: ${p1Qs + p2Cards + p3Qs} (${p1Ready + p2Ready + p3Ready} answered)`);
console.log(`  Core Vocabulary: ${coreVocab.length} topics · ${coreVocab.reduce((s, t) => s + t.words.length, 0)} pairs`);
console.log(`  Speaking Vocabulary: ${speakingVocab.length} categories · ${speakingVocab.reduce((s, t) => s + t.words.length, 0)} pairs`);
