import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  analyzeTranscript,
  applyCustomBlanks,
  calculateBandEstimate,
  extractBlankTokens,
  forgivingMatch,
  registerSpeakingData,
} from '../src/lib/utils.ts';
import {
  CoreVocabDatasetSchema,
  Part1DatasetSchema,
  Part2DatasetSchema,
  Part3DatasetSchema,
  SpeakingVocabDatasetSchema,
} from '../src/lib/schema.ts';

function loadDataJson(name: string) {
  return JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'src/data', name), 'utf-8'),
  );
}

test('Zod validates all 5 datasets and exact item counts without balancing bug', () => {
  const part1 = Part1DatasetSchema.parse(loadDataJson('part1.json'));
  const part2 = Part2DatasetSchema.parse(loadDataJson('part2.json'));
  const part3 = Part3DatasetSchema.parse(loadDataJson('part3.json'));
  const vocab = CoreVocabDatasetSchema.parse(loadDataJson('vocab.json'));
  const speakingVocab = SpeakingVocabDatasetSchema.parse(loadDataJson('vocab-speaking.json'));

  assert.equal(part1.length, 51);
  assert.equal(part1.reduce((s, t) => s + t.questions.length, 0), 382);

  assert.equal(part2.length, 8);
  assert.equal(part2.reduce((s, c) => s + c.cards.length, 0), 141);

  assert.equal(part3.length, 67);
  assert.equal(part3.reduce((s, t) => s + t.questions.length, 0), 585);

  assert.equal(vocab.length, 14);
  assert.equal(vocab.reduce((s, t) => s + t.words.length, 0), 280);

  assert.equal(speakingVocab.length, 10);
  assert.equal(speakingVocab.reduce((s, c) => s + c.words.length, 0), 120);
});

test('All requested Part 1, Part 2, and Part 3 target answers are status=ready', () => {
  const part1 = Part1DatasetSchema.parse(loadDataJson('part1.json'));
  const part2 = Part2DatasetSchema.parse(loadDataJson('part2.json'));
  const part3 = Part3DatasetSchema.parse(loadDataJson('part3.json'));

  for (const tid of ['p1-hometown', 'p1-work', 'p1-major', 'p1-accommodation', 'p1-food', 'p1-internet']) {
    const topic = part1.find((t) => t.id === tid);
    assert.ok(topic, `Missing Part 1 topic ${tid}`);
    assert.ok(topic.questions.every((q) => q.status === 'ready'), `${tid} should be 100% ready`);
  }

  const allCards = part2.flatMap((c) => c.cards);
  for (const cid of ['p2-experience-1', 'p2-person-3', 'p2-person-6', 'p2-place-3', 'p2-object-4', 'p2-media-1']) {
    const card = allCards.find((c) => c.id === cid);
    assert.ok(card, `Missing Part 2 card ${cid}`);
    assert.equal(card.status, 'ready', `${cid} should be ready`);
  }

  for (const [tid, minReady] of [
    ['p3-education', 4],
    ['p3-technology', 5],
    ['p3-environment', 5],
    ['p3-work', 5],
  ] as const) {
    const topic = part3.find((t) => t.id === tid);
    assert.ok(topic, `Missing Part 3 topic ${tid}`);
    const readyCount = topic.questions.filter((q) => q.status === 'ready').length;
    assert.ok(readyCount >= minReady, `${tid} expected >=${minReady} ready, got ${readyCount}`);
  }
});

test('forgivingMatch handles case, minor typos, and slash variants', () => {
  assert.equal(forgivingMatch('mitigate', 'Alleviate / Rectify / Mitigate'), true);
  assert.equal(forgivingMatch('enviromental degradation', 'Environmental degradation / Contamination'), true);
  assert.equal(forgivingMatch('completely wrong answer', 'Environmental degradation'), false);
});

test('analyzeTranscript counts words, fillers, WPM, and Band 6->8 upgrade hints', () => {
  const stats = analyzeTranscript(
    'Um I think pollution is basically very harmful for sea life in Dhaka.',
    20,
    [
      { b6: 'Pollution', b8: 'Environmental degradation', meaning: 'পরিবেশ দূষণ' },
      { b6: 'Harmful', b8: 'Detrimental', meaning: 'ক্ষতিকর' },
    ],
  );
  assert.equal(stats.wordCount, 13);
  assert.equal(stats.fillerCount, 2);
  assert.equal(stats.wpm, 39);
  assert.ok(stats.upgradeHints.some((h) => h.suggested === 'Environmental degradation'));
  assert.ok(stats.upgradeHints.some((h) => h.suggested === 'Detrimental'));
});

test('applyCustomBlanks and extractBlankTokens personalize bracketed placeholders', () => {
  const raw = 'I live in [your hometown / city] and study [your major].';
  assert.deepEqual(extractBlankTokens(raw), ['[your hometown / city]', '[your major]']);
  assert.equal(
    applyCustomBlanks(raw, { '[your hometown / city]': 'Sylhet', '[your major]': 'CSE' }),
    'I live in Sylhet and study CSE.',
  );
});

test('calculateBandEstimate scales cleanly between 6.0 and 8.5', () => {
  assert.deepEqual(calculateBandEstimate(0, 400, 0, 196), { band: '6.0', percent: 0 });
  assert.deepEqual(calculateBandEstimate(400, 400, 196, 196), { band: '8.5', percent: 100 });
});

test('registerSpeakingData safely merges patches and reports unknown IDs', () => {
  const datasets = {
    part1: Part1DatasetSchema.parse(loadDataJson('part1.json')),
    part2: Part2DatasetSchema.parse(loadDataJson('part2.json')),
    part3: Part3DatasetSchema.parse(loadDataJson('part3.json')),
  };
  const res = registerSpeakingData(datasets, {
    part1: {
      'nonexistent-id': { band6: 'a', band8: 'b', highlights: [] },
    },
  });
  assert.equal(res.merged, 0);
  assert.deepEqual(res.skipped, ['nonexistent-id']);
});

test('Zero Moktadir or balancing leftovers remain in codebase', () => {
  const filesToCheck = ['index.html', 'metadata.json', 'README.md'];
  for (const rel of filesToCheck) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf-8');
    assert.equal(/moktadir|e31837|Back to Dashboard/i.test(content), false, `Found legacy brand in ${rel}`);
  }
  const vocabJson = fs.readFileSync(path.resolve(process.cwd(), 'src/data/vocab.json'), 'utf-8');
  assert.equal(vocabJson.includes('balancing'), false);
});

import { computeSpeechSimilarity } from '../src/lib/utils.ts';
import { getScaledHapticPattern } from '../src/lib/haptics.ts';
import { MAX_RECORDINGS, selectRecordingIdsToEvict } from '../src/lib/storage.ts';
import { DURATION, EASE } from '../src/lib/motion.ts';
import {
  getMockStepDetails,
  getQuestionNavContext,
  getQuestionPromptModel,
  getTopicCompletion,
  MOCK_STEP_ORDER,
} from '../src/lib/selectors.ts';

test('getQuestionNavContext resolves first, middle, and last question with next-topic handoff', () => {
  const firstPrompt = getQuestionPromptModel('part-1', 'hometown', 'p1-hometown-1');
  assert.ok(firstPrompt);
  assert.equal(firstPrompt.partLabel, 'Part 1');

  const firstNav = getQuestionNavContext({
    part: 'part-1',
    topicSlug: 'hometown',
    itemId: 'p1-hometown-1',
  });
  assert.ok(firstNav);
  assert.equal(firstNav.index, 0);
  assert.equal(firstNav.isFirst, true);
  assert.equal(firstNav.prevTo, '/speaking/part-1/hometown');
  assert.equal(firstNav.prevLabel, 'Topic overview');

  const lastId = firstNav.items[firstNav.items.length - 1].id;
  const lastNav = getQuestionNavContext({
    part: 'part-1',
    topicSlug: 'hometown',
    itemId: lastId,
  });
  assert.ok(lastNav);
  assert.equal(lastNav.isLastInTopic, true);
  assert.ok(lastNav.nextTopicTo);
  assert.ok(lastNav.nextLabel.startsWith('Next topic:'));
});

test('getQuestionNavContext handles Part 2 Cue Cards and Part 3 questions cleanly', () => {
  const p2Nav = getQuestionNavContext({
    part: 'part-2',
    topicSlug: 'experience',
    itemId: 'p2-experience-1',
  });
  assert.ok(p2Nav);
  assert.equal(p2Nav.index, 0);
  assert.ok(p2Nav.nextTo?.includes('/speaking/part-2/experience/'));

  const p3Prompt = getQuestionPromptModel('part-3', 'education', 'p3-education-1');
  assert.ok(p3Prompt);
  assert.equal(p3Prompt.partLabel, 'Part 3');
});

test('getTopicCompletion calculates exact percentages', () => {
  assert.deepEqual(getTopicCompletion(['a', 'b', 'c', 'd'], ['a', 'c']), {
    doneCount: 2,
    totalCount: 4,
    percent: 50,
  });
  assert.deepEqual(getTopicCompletion([], []), { doneCount: 0, totalCount: 0, percent: 0 });
});

test('getMockStepDetails generates deterministic 10-step exam flow ending on summary', () => {
  assert.equal(MOCK_STEP_ORDER.length, 10);
  const s1 = getMockStepDetails(123456, 'part1-1');
  assert.equal(s1.prevStep, null);
  assert.equal(s1.nextStep, 'part1-2');
  assert.equal(s1.totalPromptSteps, 9);

  const sLast = getMockStepDetails(123456, 'summary');
  assert.equal(sLast.prevStep, 'part3-4');
  assert.equal(sLast.nextStep, null);
});

test('computeSpeechSimilarity matches meaningful content tokens', () => {
  const res = computeSpeechSimilarity(
    'Dhaka is a vibrant metropolis with lively cafes and rapid infrastructure growth',
    'Dhaka is an energetic metropolis known for vibrant cafes and growing infrastructure.',
  );
  assert.ok(res.score > 20);
  assert.ok(res.matchedKeywords.includes('dhaka'));
});

test('getScaledHapticPattern scales pulses across light, medium, and reduced motion', () => {
  assert.equal(getScaledHapticPattern('tap', 'light', false), 6);
  assert.equal(getScaledHapticPattern('tap', 'medium', false), 8);
  assert.deepEqual(getScaledHapticPattern('success', 'medium', false), [10, 40, 18]);
  assert.equal(getScaledHapticPattern('error', 'medium', true), 8);
});

test('selectRecordingIdsToEvict keeps 30 newest recordings and evicts oldest', () => {
  assert.equal(MAX_RECORDINGS, 30);
  const sample = Array.from({ length: 34 }, (_, idx) => ({
    id: `rec-${idx}`,
    createdAt: 1000 + idx * 10,
  }));
  const evicted = selectRecordingIdsToEvict(sample);
  assert.equal(evicted.length, 4);
  assert.deepEqual(evicted.sort(), ['rec-0', 'rec-1', 'rec-2', 'rec-3']);
});

test('Royal GSAP tokens are defined and zero motion/react leftovers exist in src', () => {
  assert.equal(EASE.royal, 'royal');
  assert.equal(EASE.transition, 'expo.inOut');
  assert.ok(DURATION.pageCurtain >= 0.5 && DURATION.sibling <= 0.5);

  const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    });

  const codeFiles = walk(path.resolve(process.cwd(), 'src')).filter((f) => /\.(ts|tsx)$/.test(f));
  for (const file of codeFiles) {
    const src = fs.readFileSync(file, 'utf-8');
    assert.equal(
      /motion\/react|framer-motion/.test(src),
      false,
      `Found leftover framer-motion import in ${file}`,
    );
  }
});

import {
  ABOUT_FAQS,
  formatSeoTitle,
  safeJsonLdStringify,
  truncateMetaDesc,
  truncateSeoTitle,
} from '../src/lib/seo.ts';
import { stepDownPerfTier } from '../src/lib/perf.ts';
import { getPerfScaledDuration } from '../src/lib/motion.ts';

test('SEO helpers enforce character budgets and escape XSS payloads in JSON-LD', () => {
  const longTitle =
    'A Very Long IELTS Speaking Part 2 Cue Card Title That Clearly Exceeds Sixty Characters In Total';
  assert.ok(truncateSeoTitle(longTitle).length <= 60);
  assert.ok(formatSeoTitle(longTitle).length <= 60);
  assert.equal(formatSeoTitle(formatSeoTitle('About & Developer')), 'About & Developer | Alaminnna');
  assert.equal(formatSeoTitle(formatSeoTitle()), formatSeoTitle());

  const longDesc =
    'This meta description talks extensively about IELTS Speaking Part 1 Part 2 Part 3 practice prompts with Bengali vocabulary upgrades, local IndexedDB audio recording, and interactive learning loops across every device.';
  assert.ok(truncateMetaDesc(longDesc).length <= 160);

  const serialized = safeJsonLdStringify({ q: '</script><script>alert(1)</script>&test' });
  assert.equal(serialized.includes('</script>'), false);
  assert.equal(serialized.includes('\\u003c/script\\u003e'), true);
});

test('About page FAQs and changelog data match required counts and shape', () => {
  assert.equal(ABOUT_FAQS.length, 6);
  const changelog = loadDataJson('changelog.json') as {
    version: string;
    entries: Array<{
      version: string;
      date: string;
      title: string;
      notes: string[];
    }>;
  };
  assert.match(changelog.version, /^v?\d+\.\d+\.\d+/);
  assert.ok(Array.isArray(changelog.entries) && changelog.entries.length >= 3);
  assert.match(changelog.entries[0].version, /^v?\d+\.\d+\.\d+/);
  assert.ok(Array.isArray(changelog.entries[0].notes) && changelog.entries[0].notes.length > 0);
});

test('Perf engine tier step-down and duration scaling behave deterministically', () => {
  assert.equal(stepDownPerfTier('full'), 'balanced');
  assert.equal(stepDownPerfTier('balanced'), 'lite');
  assert.equal(stepDownPerfTier('lite'), 'lite');

  assert.equal(getPerfScaledDuration(0.5, 'full'), 0.5);
  assert.equal(getPerfScaledDuration(0.5, 'balanced'), 0.4);
  assert.ok(getPerfScaledDuration(0.5, 'lite') <= 0.2);
});

test('Zero layout-thrashing animations, transition-all, or un-gated backdrop-blur in src/', () => {
  const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    });

  const srcDir = path.resolve(process.cwd(), 'src');
  const files = walk(srcDir).filter((f) => /\.(ts|tsx|css)$/.test(f));

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    const rel = path.relative(process.cwd(), file);

    assert.equal(
      /\btransition-all\b/.test(content),
      false,
      `Found forbidden transition-all in ${rel}`,
    );
    assert.equal(
      /height:\s*['"]auto['"]/.test(content),
      false,
      `Found layout height:'auto' animation in ${rel}`,
    );
    if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      assert.equal(
        /\bbackdrop-blur\b/.test(content),
        false,
        `Found ungated Tailwind backdrop-blur in ${rel} (use .nav-glass instead)`,
      );
    }
  }
});
