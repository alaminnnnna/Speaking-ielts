import Fuse from 'fuse.js';
import {
  coreVocabTopics,
  part1Topics,
  part2Categories,
  part3Topics,
  speakingVocabCategories,
} from '../data';

export type SearchHitGroup = 'Part 1' | 'Part 2' | 'Part 3' | 'Vocabulary';

export interface SearchDocument {
  id: string;
  group: SearchHitGroup;
  title: string;
  subtitle: string;
  keywords: string;
  to: string;
  ready?: boolean;
}

let cachedFuse: Fuse<SearchDocument> | null = null;
let cachedDocs: SearchDocument[] | null = null;

function buildDocuments(): SearchDocument[] {
  if (cachedDocs) return cachedDocs;
  const docs: SearchDocument[] = [];

  for (const t of part1Topics) {
    docs.push({
      id: `topic-${t.id}`,
      group: 'Part 1',
      title: t.topic,
      subtitle: `${t.questions.length} Part 1 questions`,
      keywords: t.questions.map((q) => q.q).join(' '),
      to: `/speaking/part-1/${t.slug}`,
      ready: t.questions.some((q) => q.status === 'ready'),
    });
    for (const q of t.questions) {
      docs.push({
        id: q.id,
        group: 'Part 1',
        title: q.q,
        subtitle: `Part 1 · ${t.topic}`,
        keywords: `${t.topic} ${q.band8 ?? ''}`,
        to: `/speaking/part-1/${t.slug}/${encodeURIComponent(q.id)}`,
        ready: q.status === 'ready',
      });
    }
  }

  for (const cat of part2Categories) {
    for (const card of cat.cards) {
      docs.push({
        id: card.id,
        group: 'Part 2',
        title: card.title,
        subtitle: `Part 2 · ${cat.category} · ${card.subtopic}`,
        keywords: `${card.bullets.join(' ')} ${card.closing}`,
        to: `/speaking/part-2/${cat.slug}/${card.id}`,
        ready: card.status === 'ready',
      });
    }
  }

  for (const t of part3Topics) {
    docs.push({
      id: `topic-${t.id}`,
      group: 'Part 3',
      title: t.topic,
      subtitle: `${t.questions.length} Part 3 questions`,
      keywords: t.questions.map((q) => q.q).join(' '),
      to: `/speaking/part-3/${t.slug}`,
      ready: t.questions.some((q) => q.status === 'ready'),
    });
    for (const q of t.questions) {
      docs.push({
        id: q.id,
        group: 'Part 3',
        title: q.q,
        subtitle: `Part 3 · ${t.topic}`,
        keywords: `${t.topic} ${q.band8 ?? ''}`,
        to: `/speaking/part-3/${t.slug}/${encodeURIComponent(q.id)}`,
        ready: q.status === 'ready',
      });
    }
  }

  for (const vt of coreVocabTopics) {
    for (let i = 0; i < vt.words.length; i++) {
      const w = vt.words[i];
      docs.push({
        id: `${vt.id}:${i}`,
        group: 'Vocabulary',
        title: `${w.b6} → ${w.b8}`,
        subtitle: `${vt.topic} · ${w.meaning}`,
        keywords: `${vt.topic} ${w.meaning} ${w.b6} ${w.b8}`,
        to: `/vocabulary/${vt.slug}/browse?card=${i}`,
      });
    }
  }

  for (const sc of speakingVocabCategories) {
    for (let i = 0; i < sc.words.length; i++) {
      const w = sc.words[i];
      docs.push({
        id: `${sc.id}:${i}`,
        group: 'Vocabulary',
        title: `${w.b6} → ${w.b8}`,
        subtitle: `${sc.topic} · ${w.meaning}`,
        keywords: `${sc.topic} ${w.meaning} ${w.b6} ${w.b8} ${w.example ?? ''}`,
        to: `/vocabulary/${sc.slug}/browse?card=${i}`,
      });
    }
  }

  cachedDocs = docs;
  return docs;
}

export function searchStudio(query: string, limit = 24): Record<SearchHitGroup, SearchDocument[]> {
  const docs = buildDocuments();
  const trimmed = query.trim();

  const grouped: Record<SearchHitGroup, SearchDocument[]> = {
    'Part 1': [],
    'Part 2': [],
    'Part 3': [],
    Vocabulary: [],
  };

  if (!trimmed) {
    grouped['Part 1'] = docs.filter((d) => d.group === 'Part 1' && d.ready).slice(0, 4);
    grouped['Part 2'] = docs.filter((d) => d.group === 'Part 2' && d.ready).slice(0, 4);
    grouped['Part 3'] = docs.filter((d) => d.group === 'Part 3' && d.ready).slice(0, 4);
    grouped['Vocabulary'] = docs.filter((d) => d.group === 'Vocabulary').slice(0, 4);
    return grouped;
  }

  if (!cachedFuse) {
    cachedFuse = new Fuse(docs, {
      keys: [
        { name: 'title', weight: 0.6 },
        { name: 'subtitle', weight: 0.25 },
        { name: 'keywords', weight: 0.15 },
      ],
      threshold: 0.36,
      ignoreLocation: true,
      minMatchCharLength: 2,
    });
  }

  const hits = cachedFuse.search(trimmed, { limit });
  for (const h of hits) {
    if (grouped[h.item.group].length < 6) {
      grouped[h.item.group].push(h.item);
    }
  }
  return grouped;
}
