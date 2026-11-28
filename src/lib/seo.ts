import { BRAND_NAME, CREATOR, PRODUCT_TITLE } from './constants';
import { getCoverageStats } from './selectors';
import type { CueCard, Part1Topic, Part3Topic } from './types';

export interface SeoRouteMeta {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  ogType?: 'website' | 'article';
  ogImage?: string;
  jsonLd?: Record<string, unknown>[];
}

export interface BreadcrumbJsonLdItem {
  name: string;
  path: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export const ABOUT_FAQS: FaqEntry[] = [
  {
    question: 'Is Alaminnna · IELTS Speaking Studio completely free to use?',
    answer:
      'Yes. All 1,108 IELTS Speaking Part 1, Part 2, and Part 3 prompts, Band 6 to Band 8 model comparisons, 400 vocabulary upgrades with Bengali meanings, voice recording, and mock tests are completely free with no paywall or account needed.',
  },
  {
    question: 'Does the speaking studio work offline without mobile data?',
    answer:
      'Yes. Once you visit or tap Download for offline in Progress Settings, all prompts, model answers, vocabulary flashcards, quizzes, and your saved voice recordings work offline inside IndexedDB and the service worker cache.',
  },
  {
    question: 'Should I memorise the Band 8 model answers word for word?',
    answer:
      'No. IELTS examiners immediately recognise memorised scripts and mark down unnatural delivery. Follow the Think → Speak → Learn loop: speak first in your own words, then borrow 2 or 3 natural Band 8 phrasing upgrades and structural patterns.',
  },
  {
    question: 'Are my voice recordings or notes uploaded to any server?',
    answer:
      'Never. No account is required. Audio recordings, transcripts, notes, streak history, and progress stay strictly on your own device in browser localStorage and IndexedDB, and can be exported or cleared anytime.',
  },
  {
    question: 'Which browsers support voice recording and speech playback?',
    answer:
      'Chrome, Edge, and Android Chromium browsers support both local microphone recording and browser speech synthesis. On iOS Safari and Firefox desktop, audio recording and timers work cleanly, and you can type or review spoken transcripts if live speech recognition is unavailable.',
  },
  {
    question: 'How do I install the studio like a native app on Android or iPhone?',
    answer:
      'On Android Chrome or desktop Chrome/Edge, tap the Install App button in the prompt banner or Progress page. On iPhone Safari, tap the Share icon in the browser bar and choose Add to Home Screen.',
  },
];

export function getSiteUrl(): string {
  const fromVite =
    typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_SITE_URL;
  const fromProcessVite =
    typeof process !== 'undefined' ? process.env?.VITE_SITE_URL : undefined;
  const fromProcessNext =
    typeof process !== 'undefined' ? process.env?.NEXT_PUBLIC_SITE_URL : undefined;

  const raw = (
    fromVite ||
    fromProcessVite ||
    fromProcessNext ||
    'https://speaking-with-alaminnna.vercel.app'
  ).trim();
  return raw.replace(/\/+$/, '');
}

export function getGscVerificationToken(): string {
  const fromVite =
    typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_GSC_VERIFICATION;
  const fromProcess =
    typeof process !== 'undefined' ? process.env?.VITE_GSC_VERIFICATION : undefined;
  return (fromVite || fromProcess || '').trim();
}

export function truncateSeoTitle(raw: string, maxLen = 60): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > 24 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[·\-|:,]+$/, '').trim()}…`;
}

export function truncateMetaDesc(raw: string, maxLen = 160): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > 80 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,:;.\-]+$/, '').trim()}…`;
}

export function formatSeoTitle(pageTitle?: string): string {
  const defaultTitle = truncateSeoTitle(PRODUCT_TITLE, 60);
  if (!pageTitle) {
    return defaultTitle;
  }
  const suffix = ` | ${BRAND_NAME}`;
  if (pageTitle === defaultTitle || pageTitle.endsWith(suffix)) {
    return truncateSeoTitle(pageTitle, 60);
  }
  if (pageTitle.length + suffix.length <= 60) {
    return `${pageTitle}${suffix}`;
  }
  const budget = 60 - suffix.length;
  return `${truncateSeoTitle(pageTitle, Math.max(20, budget))}${suffix}`;
}

export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export function buildWebSiteJsonLd(siteUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: PRODUCT_TITLE,
    alternateName: BRAND_NAME,
    url: siteUrl,
    inLanguage: ['en', 'bn-BD'],
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildPersonJsonLd(siteUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: CREATOR.name,
    alternateName: CREATOR.handle,
    description: CREATOR.bio,
    url: CREATOR.links.website,
    image: CREATOR.avatarUrl,
    homeLocation: {
      '@type': 'Place',
      name: CREATOR.location,
    },
    sameAs: [
      CREATOR.links.website,
      CREATOR.links.github,
      CREATOR.links.linkedin,
      CREATOR.links.youtube,
      CREATOR.links.instagram,
      CREATOR.links.devto,
      CREATOR.links.hashnode,
      CREATOR.links.npm,
      `${siteUrl}/about`,
    ],
  };
}

export function buildWebAppJsonLd(siteUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: PRODUCT_TITLE,
    url: siteUrl,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires HTML5 browser with Web Audio API',
    inLanguage: ['en', 'bn-BD'],
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'BDT',
    },
    author: {
      '@type': 'Person',
      name: CREATOR.name,
      alternateName: CREATOR.handle,
      url: CREATOR.links.website,
    },
  };
}

export function buildBreadcrumbListJsonLd(
  siteUrl: string,
  items: BreadcrumbJsonLdItem[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${siteUrl}${item.path}`,
    })),
  };
}

export function buildFaqPageJsonLd(faqs: FaqEntry[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildLearningResourceJsonLd(
  siteUrl: string,
  params: {
    name: string;
    description: string;
    path: string;
    learningResourceType: string;
    about?: string;
  },
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: params.name,
    description: params.description,
    url: `${siteUrl}${params.path}`,
    learningResourceType: params.learningResourceType,
    educationalLevel: 'IELTS Band 6 to Band 8+',
    inLanguage: ['en', 'bn-BD'],
    isAccessibleForFree: true,
    ...(params.about ? { about: params.about } : {}),
    author: {
      '@type': 'Person',
      name: CREATOR.name,
      alternateName: CREATOR.handle,
    },
  };
}

export function buildHomeSeo(siteUrl = getSiteUrl()): SeoRouteMeta {
  const stats = getCoverageStats();
  return {
    title: formatSeoTitle(),
    description: truncateMetaDesc(
      `Practice ${stats.totalPrompts.toLocaleString()} IELTS Speaking Part 1, Part 2 & Part 3 questions with Band 8+ answers, recording & ${stats.totalVocabWords} Bengali vocab upgrades.`,
    ),
    path: '/',
    ogType: 'website',
    ogImage: '/og-default.png',
    jsonLd: [
      buildWebSiteJsonLd(siteUrl),
      buildWebAppJsonLd(siteUrl),
      buildPersonJsonLd(siteUrl),
    ],
  };
}

export function buildSpeakingHubSeo(siteUrl = getSiteUrl()): SeoRouteMeta {
  const stats = getCoverageStats();
  return {
    title: formatSeoTitle('Speaking Practice Hub'),
    description: truncateMetaDesc(
      `Practice ${stats.part1Topics} Part 1 topics, ${stats.part2Cards} Part 2 cue cards, ${stats.part3Topics} Part 3 discussions & full 14-min IELTS mock exams.`,
    ),
    path: '/speaking',
    jsonLd: [
      buildBreadcrumbListJsonLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: 'Speaking', path: '/speaking' },
      ]),
    ],
  };
}

export function buildAboutSeo(siteUrl = getSiteUrl()): SeoRouteMeta {
  return {
    title: formatSeoTitle('About & Developer'),
    description: truncateMetaDesc(
      `Learn how Alaminnna IELTS Speaking Studio works, privacy & offline storage, FAQ, and meet creator Al A Min (Alaminnna) from Dhaka, Bangladesh.`,
    ),
    path: '/about',
    jsonLd: [
      buildBreadcrumbListJsonLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
      ]),
      buildPersonJsonLd(siteUrl),
      buildFaqPageJsonLd(ABOUT_FAQS),
    ],
  };
}

export function buildPart1TopicSeo(topic: Part1Topic, siteUrl = getSiteUrl()): SeoRouteMeta {
  return {
    title: formatSeoTitle(`${topic.topic} · Part 1`),
    description: truncateMetaDesc(
      `Practice ${topic.questions.length} IELTS Speaking Part 1 questions on ${topic.topic} with Think → Speak → Learn steps and Band 8+ models.`,
    ),
    path: `/speaking/part-1/${topic.slug}`,
    jsonLd: [
      buildBreadcrumbListJsonLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: 'Speaking', path: '/speaking' },
        { name: 'Part 1', path: '/speaking/part-1' },
        { name: topic.topic, path: `/speaking/part-1/${topic.slug}` },
      ]),
      buildLearningResourceJsonLd(siteUrl, {
        name: `${topic.topic} — IELTS Speaking Part 1`,
        description: `${topic.questions.length} authentic interview questions for ${topic.topic}.`,
        path: `/speaking/part-1/${topic.slug}`,
        learningResourceType: 'Practice Problems',
        about: topic.topic,
      }),
    ],
  };
}

export function buildPart2CardSeo(
  categoryName: string,
  categorySlug: string,
  card: CueCard,
  siteUrl = getSiteUrl(),
): SeoRouteMeta {
  return {
    title: formatSeoTitle(`${card.title} · Part 2`),
    description: truncateMetaDesc(
      `IELTS Speaking Part 2 Cue Card: ${card.prompt} Practice with 1-min prep timer, 2-min long turn & Band 8+ model.`,
    ),
    path: `/speaking/part-2/${categorySlug}/${card.id}`,
    jsonLd: [
      buildBreadcrumbListJsonLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: 'Part 2', path: '/speaking/part-2' },
        { name: categoryName, path: `/speaking/part-2/${categorySlug}` },
        { name: card.title, path: `/speaking/part-2/${categorySlug}/${card.id}` },
      ]),
      buildLearningResourceJsonLd(siteUrl, {
        name: card.title,
        description: card.prompt,
        path: `/speaking/part-2/${categorySlug}/${card.id}`,
        learningResourceType: 'Cue Card Practice',
        about: card.subtopic,
      }),
    ],
  };
}

export function buildPart3TopicSeo(topic: Part3Topic, siteUrl = getSiteUrl()): SeoRouteMeta {
  return {
    title: formatSeoTitle(`${topic.topic} · Part 3`),
    description: truncateMetaDesc(
      `Master ${topic.questions.length} IELTS Speaking Part 3 discussion questions on ${topic.topic} using the PEEL framework and Band 8+ models.`,
    ),
    path: `/speaking/part-3/${topic.slug}`,
    jsonLd: [
      buildBreadcrumbListJsonLd(siteUrl, [
        { name: 'Home', path: '/' },
        { name: 'Speaking', path: '/speaking' },
        { name: 'Part 3', path: '/speaking/part-3' },
        { name: topic.topic, path: `/speaking/part-3/${topic.slug}` },
      ]),
      buildLearningResourceJsonLd(siteUrl, {
        name: `${topic.topic} — IELTS Speaking Part 3`,
        description: `${topic.questions.length} abstract discussion questions on ${topic.topic}.`,
        path: `/speaking/part-3/${topic.slug}`,
        learningResourceType: 'Discussion Prompts',
        about: topic.topic,
      }),
    ],
  };
}
