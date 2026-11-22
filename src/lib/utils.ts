import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type {
  CustomBlankValues,
  Part1Topic,
  Part2Category,
  Part3Topic,
  SpeakingBatch,
} from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeAnswer(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/\s+/g, ' ');
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = Math.min(prev, dp[j], dp[j - 1]) + 1;
      }
      prev = temp;
    }
  }
  return dp[n];
}

export function forgivingMatch(attempt: string, target: string): boolean {
  const normAttempt = normalizeAnswer(attempt);
  if (!normAttempt) return false;

  // Support slash-separated acceptable Band 8 variants (e.g. "Mitigate / Alleviate")
  const variants = target
    .split('/')
    .map((v) => normalizeAnswer(v))
    .filter(Boolean);

  for (const v of variants) {
    if (normAttempt === v) return true;
    const dist = levenshtein(normAttempt, v);
    const maxAllowed = v.length >= 10 ? 2 : v.length >= 6 ? 1 : 0;
    if (dist <= maxAllowed) return true;
  }
  return false;
}

const FILLER_REGEX = /\b(um+|uh+|er+|ah+|like|you know|basically|actually|literally)\b/gi;

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'that',
  'this',
  'with',
  'from',
  'they',
  'have',
  'has',
  'had',
  'are',
  'was',
  'were',
  'been',
  'being',
  'very',
  'really',
  'just',
  'into',
  'about',
  'more',
  'also',
  'when',
  'where',
  'what',
  'which',
  'their',
  'there',
  'would',
  'could',
  'should',
  'your',
  'some',
  'make',
  'than',
  'them',
  'then',
]);

export interface TranscriptAnalysis {
  wordCount: number;
  fillerCount: number;
  fillersFound: string[];
  wpm: number | null;
  upgradeHints: { used: string; suggested: string; meaning: string }[];
}

export function analyzeTranscript(
  transcript: string,
  durationSeconds: number,
  vocabPairs: { b6: string; b8: string; meaning: string }[],
): TranscriptAnalysis {
  const trimmed = transcript.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const matches = trimmed.match(FILLER_REGEX) ?? [];
  const wpm =
    durationSeconds > 5 && wordCount > 0
      ? Math.round((wordCount / durationSeconds) * 60)
      : null;

  const lower = ` ${trimmed.toLowerCase()} `;
  const upgradeHints: { used: string; suggested: string; meaning: string }[] = [];
  const seen = new Set<string>();

  for (const pair of vocabPairs) {
    const b6Clean = pair.b6.split('/')[0].trim().toLowerCase();
    if (b6Clean.length < 4 || seen.has(b6Clean)) continue;
    if (lower.includes(` ${b6Clean} `)) {
      seen.add(b6Clean);
      upgradeHints.push({
        used: pair.b6,
        suggested: pair.b8,
        meaning: pair.meaning,
      });
      if (upgradeHints.length >= 4) break;
    }
  }

  return {
    wordCount,
    fillerCount: matches.length,
    fillersFound: Array.from(new Set(matches.map((m) => m.toLowerCase()))),
    wpm,
    upgradeHints,
  };
}

export function computeSpeechSimilarity(
  spoken: string,
  target: string,
): { score: number; matchedKeywords: string[] } {
  const spokenTokens = new Set(
    normalizeAnswer(spoken)
      .split(' ')
      .filter((w) => w.length >= 4 && !STOP_WORDS.has(w)),
  );
  const targetTokens = Array.from(
    new Set(
      normalizeAnswer(target)
        .split(' ')
        .filter((w) => w.length >= 4 && !STOP_WORDS.has(w)),
    ),
  );

  if (spokenTokens.size === 0 || targetTokens.length === 0) {
    return { score: 0, matchedKeywords: [] };
  }

  const matchedKeywords = targetTokens.filter((tok) => spokenTokens.has(tok));
  const coverage = matchedKeywords.length / Math.min(targetTokens.length, 18);
  const score = Math.min(100, Math.round(coverage * 100));

  return {
    score,
    matchedKeywords: matchedKeywords.slice(0, 6),
  };
}

export function applyCustomBlanks(text: string, values: CustomBlankValues): string {
  let result = text;
  for (const [token, replacement] of Object.entries(values)) {
    if (!replacement.trim()) continue;
    result = result.split(token).join(replacement.trim());
  }
  return result;
}

export function extractBlankTokens(text: string): string[] {
  const matches = text.match(/\[[^\]]+\]/g);
  return matches ? Array.from(new Set(matches)) : [];
}

export function calculateBandEstimate(
  learnedCount: number,
  totalVocabCount: number,
  practisedCount: number,
  totalReadyCount: number,
): { band: string; percent: number } {
  const safeVocabPct = totalVocabCount > 0 ? Math.min(1, learnedCount / totalVocabCount) : 0;
  const safeSpeakPct =
    totalReadyCount > 0 ? Math.min(1, practisedCount / Math.max(20, totalReadyCount)) : 0;
  const combined = safeVocabPct * 0.55 + safeSpeakPct * 0.45;
  const percent = Math.round(combined * 100);
  const rawBand = 6.0 + combined * 2.5;
  const snapped = Math.min(8.5, Math.round(rawBand * 2) / 2);
  return {
    band: snapped.toFixed(1),
    percent,
  };
}

export function registerSpeakingData(
  datasets: {
    part1: Part1Topic[];
    part2: Part2Category[];
    part3: Part3Topic[];
  },
  batch: SpeakingBatch,
): { merged: number; skipped: string[] } {
  let merged = 0;
  const skipped: string[] = [];

  if (batch.part1) {
    const qMap = new Map<string, Part1Topic['questions'][number]>();
    for (const topic of datasets.part1) {
      for (const q of topic.questions) qMap.set(q.id, q);
    }
    for (const [id, patch] of Object.entries(batch.part1)) {
      const target = qMap.get(id);
      if (!target) {
        skipped.push(id);
        continue;
      }
      target.band6 = patch.band6;
      target.band8 = patch.band8;
      target.highlights = patch.highlights ?? [];
      target.tipBn = patch.tipBn ?? '';
      target.status = 'ready';
      merged++;
    }
  }

  if (batch.part2) {
    const cMap = new Map<string, Part2Category['cards'][number]>();
    for (const cat of datasets.part2) {
      for (const card of cat.cards) cMap.set(card.id, card);
    }
    for (const [id, patch] of Object.entries(batch.part2)) {
      const target = cMap.get(id);
      if (!target) {
        skipped.push(id);
        continue;
      }
      target.band6 = patch.band6;
      target.band8 = patch.band8;
      target.highlights = patch.highlights ?? [];
      target.tipBn = patch.tipBn ?? '';
      target.status = 'ready';
      merged++;
    }
  }

  if (batch.part3) {
    const qMap = new Map<string, Part3Topic['questions'][number]>();
    for (const topic of datasets.part3) {
      for (const q of topic.questions) qMap.set(q.id, q);
    }
    for (const [id, patch] of Object.entries(batch.part3)) {
      const target = qMap.get(id);
      if (!target) {
        skipped.push(id);
        continue;
      }
      target.band6 = patch.band6;
      target.band8 = patch.band8;
      target.highlights = patch.highlights ?? [];
      target.tipBn = patch.tipBn ?? '';
      target.status = 'ready';
      merged++;
    }
  }

  return { merged, skipped };
}

export function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
