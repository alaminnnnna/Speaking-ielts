import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import {
  CoreVocabDatasetSchema,
  Part1DatasetSchema,
  Part2DatasetSchema,
  Part3DatasetSchema,
  SpeakingVocabDatasetSchema,
} from '../src/lib/schema';
import {
  ABOUT_FAQS,
  buildAboutSeo,
  buildBreadcrumbListJsonLd,
  buildHomeSeo,
  buildLearningResourceJsonLd,
  buildPart1TopicSeo,
  buildPart2CardSeo,
  buildPart3TopicSeo,
  buildSpeakingHubSeo,
  formatSeoTitle,
  safeJsonLdStringify,
  truncateMetaDesc,
} from '../src/lib/seo';

dotenv.config({ quiet: true });

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'src/data');
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public');
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');

const SITE_URL = (
  process.env.VITE_SITE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  'https://speaking-with-alaminnna.vercel.app'
)
  .trim()
  .replace(/\/+$/, '');

const GSC_TOKEN = (process.env.VITE_GSC_VERIFICATION || '').trim();
const LASTMOD = new Date().toISOString().slice(0, 10);

interface SitemapEntry {
  loc: string;
  priority: string;
  changefreq: string;
}

interface PrerenderRoute {
  routePath: string;
  title: string;
  description: string;
  noindex?: boolean;
  ogType?: 'website' | 'article';
  ogImage?: string;
  jsonLd: Record<string, unknown>[];
  bodyHtml: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadJson(name: string): unknown {
  return JSON.parse(fs.readFileSync(path.resolve(DATA_DIR, name), 'utf-8'));
}

function buildOgSvg(kicker: string, title: string, subtitle: string): string {
  const safeKicker = escapeHtml(kicker.slice(0, 48));
  const safeTitle = escapeHtml(title.slice(0, 56));
  const safeSub = escapeHtml(subtitle.slice(0, 96));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#F7F7F7"/>
  <rect x="48" y="48" width="1104" height="534" rx="36" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
  <rect x="96" y="96" width="104" height="10" rx="5" fill="#FFD400"/>
  <text x="96" y="148" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="22" font-weight="800" fill="#6B7280" letter-spacing="2">${safeKicker.toUpperCase()}</text>
  <text x="96" y="255" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="56" font-weight="800" fill="#101828">${safeTitle}</text>
  <text x="96" y="330" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="28" font-weight="600" fill="#6B7280">${safeSub}</text>
  <rect x="96" y="468" width="380" height="58" rx="29" fill="#FFD400"/>
  <text x="128" y="505" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="24" font-weight="800" fill="#101828">Alaminnna · IELTS Studio</text>
  <text x="1100" y="505" text-anchor="end" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="22" font-weight="700" fill="#6B7280">Dhaka · Band 6 → Band 8+</text>
</svg>`;
}

export function buildSitemapXmlChunks(entries: SitemapEntry[], chunkSize = 5000): string[] {
  const chunks: SitemapEntry[][] = [];
  for (let i = 0; i < entries.length; i += chunkSize) {
    chunks.push(entries.slice(i, i + chunkSize));
  }
  return chunks.map((chunk) => {
    const urls = chunk
      .map(
        (item) => `  <url>
    <loc>${escapeHtml(item.loc)}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`,
      )
      .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  });
}

function injectHeadTagsAndContent(
  templateHtml: string,
  route: PrerenderRoute,
): string {
  const cleanPath = route.routePath.startsWith('/') ? route.routePath : `/${route.routePath}`;
  const canonicalUrl = `${SITE_URL}${cleanPath === '/' ? '' : cleanPath}` || SITE_URL;
  const fullTitle = escapeHtml(route.title);
  const fullDesc = escapeHtml(truncateMetaDesc(route.description));
  const ogImg = `${SITE_URL}${route.ogImage || '/og-default.png'}`;
  const robots = route.noindex ? 'noindex, follow' : 'index, follow';

  let html = templateHtml;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${fullTitle}</title>`);

  // Strip any existing canonical / hreflang / robots / jsonld from template before injecting clean route tags
  html = html
    .replace(/<meta\s+name="description"[\s\S]*?\/>/i, '')
    .replace(/<meta\s+name="robots"[\s\S]*?\/>/i, '')
    .replace(/<meta\s+property="og:[\s\S]*?\/>/gi, '')
    .replace(/<meta\s+name="twitter:[\s\S]*?\/>/gi, '')
    .replace(/<link\s+rel="canonical"[\s\S]*?\/>/gi, '')
    .replace(/<link\s+rel="alternate"\s+hreflang=[\s\S]*?\/>/gi, '');

  const jsonLdScripts = route.jsonLd
    .map(
      (entry) =>
        `<script type="application/ld+json" data-studio-jsonld="true">${safeJsonLdStringify(entry)}</script>`,
    )
    .join('\n    ');

  const gscMeta = GSC_TOKEN
    ? `<meta name="google-site-verification" content="${escapeHtml(GSC_TOKEN)}" />\n    `
    : '';

  const headBlock = `<meta name="description" content="${fullDesc}" />
    <meta name="robots" content="${robots}" />
    ${gscMeta}<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <link rel="alternate" hreflang="en" href="${escapeHtml(canonicalUrl)}" />
    <link rel="alternate" hreflang="bn-BD" href="${escapeHtml(canonicalUrl)}" />
    <link rel="alternate" hreflang="x-default" href="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="${route.ogType || 'website'}" />
    <meta property="og:site_name" content="Alaminnna · IELTS Speaking Studio" />
    <meta property="og:title" content="${fullTitle}" />
    <meta property="og:description" content="${fullDesc}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtml(ogImg)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${fullTitle}" />
    <meta name="twitter:description" content="${fullDesc}" />
    <meta name="twitter:image" content="${escapeHtml(ogImg)}" />
    ${jsonLdScripts}`;

  html = html.replace('</head>', `    ${headBlock}\n  </head>`);
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${route.bodyHtml}</div>`,
  );

  return html;
}

function writeFileEnsuringDir(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf-8');
}

function main(): void {
  const part1 = Part1DatasetSchema.parse(loadJson('part1.json'));
  const part2 = Part2DatasetSchema.parse(loadJson('part2.json'));
  const part3 = Part3DatasetSchema.parse(loadJson('part3.json'));
  const coreVocab = CoreVocabDatasetSchema.parse(loadJson('vocab.json'));
  const speakingVocab = SpeakingVocabDatasetSchema.parse(loadJson('vocab-speaking.json'));

  const robotsTxt = `User-agent: *
Allow: /
Disallow: /api
Disallow: /progress
Disallow: /offline

Sitemap: ${SITE_URL}/sitemap.xml
`;

  writeFileEnsuringDir(path.resolve(PUBLIC_DIR, 'robots.txt'), robotsTxt);
  writeFileEnsuringDir(path.resolve(PUBLIC_DIR, 'og-default.svg'), buildOgSvg(
    'Speaking Practice Studio',
    'Alaminnna · IELTS Studio',
    '1,108 Speaking Prompts · 400 Band 6 → 8 Upgrades',
  ));

  const sitemapEntries: SitemapEntry[] = [
    { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${SITE_URL}/speaking`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${SITE_URL}/speaking/part-1`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${SITE_URL}/speaking/part-2`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${SITE_URL}/speaking/part-3`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${SITE_URL}/speaking/mock-test`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${SITE_URL}/vocabulary`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${SITE_URL}/guide`, priority: '0.9', changefreq: 'monthly' },
    { loc: `${SITE_URL}/about`, priority: '0.9', changefreq: 'monthly' },
    { loc: `${SITE_URL}/search`, priority: '0.8', changefreq: 'weekly' },
  ];

  for (const t of part1) {
    sitemapEntries.push({
      loc: `${SITE_URL}/speaking/part-1/${t.slug}`,
      priority: '0.8',
      changefreq: 'weekly',
    });
    for (const q of t.questions) {
      sitemapEntries.push({
        loc: `${SITE_URL}/speaking/part-1/${t.slug}/${encodeURIComponent(q.id)}`,
        priority: '0.7',
        changefreq: 'monthly',
      });
    }
  }

  for (const cat of part2) {
    sitemapEntries.push({
      loc: `${SITE_URL}/speaking/part-2/${cat.slug}`,
      priority: '0.8',
      changefreq: 'weekly',
    });
    for (const c of cat.cards) {
      sitemapEntries.push({
        loc: `${SITE_URL}/speaking/part-2/${cat.slug}/${encodeURIComponent(c.id)}`,
        priority: '0.7',
        changefreq: 'monthly',
      });
    }
  }

  for (const t of part3) {
    sitemapEntries.push({
      loc: `${SITE_URL}/speaking/part-3/${t.slug}`,
      priority: '0.8',
      changefreq: 'weekly',
    });
    for (const q of t.questions) {
      sitemapEntries.push({
        loc: `${SITE_URL}/speaking/part-3/${t.slug}/${encodeURIComponent(q.id)}`,
        priority: '0.7',
        changefreq: 'monthly',
      });
    }
  }

  for (const v of [...coreVocab, ...speakingVocab]) {
    sitemapEntries.push({
      loc: `${SITE_URL}/vocabulary/${v.slug}`,
      priority: '0.8',
      changefreq: 'monthly',
    });
  }

  const sitemapChunks = buildSitemapXmlChunks(sitemapEntries, 5000);
  if (sitemapChunks.length === 1) {
    writeFileEnsuringDir(path.resolve(PUBLIC_DIR, 'sitemap.xml'), sitemapChunks[0]);
  }

  // If dist/ does not exist yet (dev pre-sync), exit cleanly after updating public/
  const distIndexPath = path.resolve(DIST_DIR, 'index.html');
  if (!fs.existsSync(DIST_DIR) || !fs.existsSync(distIndexPath)) {
    console.log(`SEO public assets updated (${sitemapEntries.length} URLs).`);
    return;
  }

  const templateHtml = fs.readFileSync(distIndexPath, 'utf-8');
  writeFileEnsuringDir(path.resolve(DIST_DIR, 'robots.txt'), robotsTxt);

  if (sitemapChunks.length === 1) {
    writeFileEnsuringDir(path.resolve(DIST_DIR, 'sitemap.xml'), sitemapChunks[0]);
  } else {
    const indexItems = sitemapChunks
      .map((chunk, idx) => {
        const chunkName = `sitemap-${idx}.xml`;
        writeFileEnsuringDir(path.resolve(DIST_DIR, chunkName), chunk);
        return `  <sitemap>\n    <loc>${SITE_URL}/${chunkName}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n  </sitemap>`;
      })
      .join('\n');
    writeFileEnsuringDir(
      path.resolve(DIST_DIR, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexItems}\n</sitemapindex>\n`,
    );
  }

  // Generate dynamic OG SVGs inside dist/og/
  writeFileEnsuringDir(
    path.resolve(DIST_DIR, 'og/home.svg'),
    buildOgSvg('IELTS Speaking Studio', 'Speak Fluently to Band 8+', '1,108 prompts · Band 6 → 8 Bengali vocab'),
  );
  writeFileEnsuringDir(
    path.resolve(DIST_DIR, 'og/about.svg'),
    buildOgSvg('About & Developer', 'Al A Min (Alaminnna)', 'Free local-first IELTS Speaking practice studio'),
  );

  const prerenderQueue: PrerenderRoute[] = [];

  // Home
  const homeSeo = buildHomeSeo(SITE_URL);
  prerenderQueue.push({
    routePath: '/',
    title: homeSeo.title,
    description: homeSeo.description,
    jsonLd: homeSeo.jsonLd || [],
    bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
      <h1>Speak fluently. Upgrade every sentence to Band 8+.</h1>
      <p>${escapeHtml(homeSeo.description)}</p>
      <nav><a href="/speaking">Speaking Hub</a> · <a href="/vocabulary">Vocabulary Lab</a> · <a href="/about">About</a></nav>
    </main>`,
  });

  // Speaking Hub
  const hubSeo = buildSpeakingHubSeo(SITE_URL);
  prerenderQueue.push({
    routePath: '/speaking',
    title: hubSeo.title,
    description: hubSeo.description,
    jsonLd: hubSeo.jsonLd || [],
    bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
      <h1>IELTS Speaking Studio</h1>
      <p>${escapeHtml(hubSeo.description)}</p>
      <ul>
        <li><a href="/speaking/part-1">Part 1 Interview (${part1.length} topics)</a></li>
        <li><a href="/speaking/part-2">Part 2 Cue Cards (${part2.reduce((s, c) => s + c.cards.length, 0)} cards)</a></li>
        <li><a href="/speaking/part-3">Part 3 Discussion (${part3.length} topics)</a></li>
        <li><a href="/speaking/mock-test">14-Minute Mock Exam</a></li>
      </ul>
    </main>`,
  });

  // Grids
  prerenderQueue.push({
    routePath: '/speaking/part-1',
    title: formatSeoTitle('Part 1 Topics'),
    description: `Browse ${part1.length} authentic IELTS Speaking Part 1 topics and 382 interview questions.`,
    jsonLd: [
      buildBreadcrumbListJsonLd(SITE_URL, [
        { name: 'Home', path: '/' },
        { name: 'Speaking', path: '/speaking' },
        { name: 'Part 1', path: '/speaking/part-1' },
      ]),
    ],
    bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
      <h1>All ${part1.length} IELTS Speaking Part 1 Topics</h1>
      <ul>${part1.map((t) => `<li><a href="/speaking/part-1/${t.slug}">${escapeHtml(t.topic)} (${t.questions.length} questions)</a></li>`).join('')}</ul>
    </main>`,
  });

  prerenderQueue.push({
    routePath: '/speaking/part-2',
    title: formatSeoTitle('Part 2 Cue Cards'),
    description: `Browse 141 IELTS Speaking Part 2 Cue Cards across ${part2.length} categories with timers and Band 8 models.`,
    jsonLd: [
      buildBreadcrumbListJsonLd(SITE_URL, [
        { name: 'Home', path: '/' },
        { name: 'Speaking', path: '/speaking' },
        { name: 'Part 2 Cue Cards', path: '/speaking/part-2' },
      ]),
    ],
    bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
      <h1>141 Part 2 Cue Cards across ${part2.length} Categories</h1>
      <ul>${part2.map((c) => `<li><a href="/speaking/part-2/${c.slug}">${escapeHtml(c.category)} (${c.cards.length} cue cards)</a></li>`).join('')}</ul>
    </main>`,
  });

  prerenderQueue.push({
    routePath: '/speaking/part-3',
    title: formatSeoTitle('Part 3 Discussion'),
    description: `Browse ${part3.length} IELTS Speaking Part 3 topics and 585 analytical discussion questions.`,
    jsonLd: [
      buildBreadcrumbListJsonLd(SITE_URL, [
        { name: 'Home', path: '/' },
        { name: 'Speaking', path: '/speaking' },
        { name: 'Part 3 Discussion', path: '/speaking/part-3' },
      ]),
    ],
    bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
      <h1>All ${part3.length} IELTS Speaking Part 3 Topics</h1>
      <ul>${part3.map((t) => `<li><a href="/speaking/part-3/${t.slug}">${escapeHtml(t.topic)} (${t.questions.length} questions)</a></li>`).join('')}</ul>
    </main>`,
  });

  prerenderQueue.push({
    routePath: '/speaking/mock-test',
    title: formatSeoTitle('14-Minute Mock Exam'),
    description: 'Simulate a complete 11-14 minute IELTS Speaking exam across Part 1, Part 2 cue card, and Part 3 discussion.',
    jsonLd: [
      buildBreadcrumbListJsonLd(SITE_URL, [
        { name: 'Home', path: '/' },
        { name: 'Speaking', path: '/speaking' },
        { name: 'Mock Test', path: '/speaking/mock-test' },
      ]),
    ],
    bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
      <h1>Full 11–14 Minute IELTS Speaking Mock Test</h1>
      <p>Part 1 warm-up → Part 2 1-min prep + 2-min long turn → Part 3 discussion → Band 8+ model review.</p>
    </main>`,
  });

  prerenderQueue.push({
    routePath: '/vocabulary',
    title: formatSeoTitle('Vocabulary Lab'),
    description: 'Master 400 Band 6 to Band 8 IELTS vocabulary upgrades across 14 core topics and 10 speaking discourse sets.',
    jsonLd: [
      buildBreadcrumbListJsonLd(SITE_URL, [
        { name: 'Home', path: '/' },
        { name: 'Vocabulary Lab', path: '/vocabulary' },
      ]),
    ],
    bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
      <h1>Vocabulary Upgrade Lab</h1>
      <ul>${[...coreVocab, ...speakingVocab].map((v) => `<li><a href="/vocabulary/${v.slug}">${escapeHtml(v.topic)} (${v.words.length} pairs)</a></li>`).join('')}</ul>
    </main>`,
  });

  prerenderQueue.push({
    routePath: '/guide',
    title: formatSeoTitle('Band 8 Examiner Guide'),
    description: 'Understand how IELTS Speaking examiners score Band 6 vs Band 8 across Fluency, Lexical Resource, Grammar & Pronunciation.',
    jsonLd: [
      buildBreadcrumbListJsonLd(SITE_URL, [
        { name: 'Home', path: '/' },
        { name: 'Band 8 Guide', path: '/guide' },
      ]),
    ],
    bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
      <h1>How Examiners Score Band 6 vs Band 8</h1>
      <p>Fluency &amp; Coherence, Lexical Resource, Grammatical Range &amp; Accuracy, and Pronunciation (25% each).</p>
    </main>`,
  });

  prerenderQueue.push({
    routePath: '/search',
    title: formatSeoTitle('Search Index'),
    description: 'Search 1,108 IELTS Speaking Part 1, Part 2, and Part 3 questions plus 400 Band 6 to Band 8 vocabulary upgrades.',
    jsonLd: [],
    bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
      <h1>Search Questions, Cue Cards &amp; Vocabulary</h1>
    </main>`,
  });

  // /about with full FAQ HTML + FAQPage JSON-LD
  const aboutSeo = buildAboutSeo(SITE_URL);
  prerenderQueue.push({
    routePath: '/about',
    title: aboutSeo.title,
    description: aboutSeo.description,
    jsonLd: aboutSeo.jsonLd || [],
    bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
      <h1>About Alaminnna · IELTS Speaking Studio</h1>
      <p>Built by Al A Min (Alaminnna) from Dhaka, Bangladesh. Local-first IELTS Speaking practice studio.</p>
      <section>
        <h2>Frequently Asked Questions</h2>
        ${ABOUT_FAQS.map((f) => `<article><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></article>`).join('')}
      </section>
    </main>`,
  });

  // Part 1 Topics & Individual Questions
  for (const t of part1) {
    const topicSeo = buildPart1TopicSeo(t, SITE_URL);
    prerenderQueue.push({
      routePath: `/speaking/part-1/${t.slug}`,
      title: topicSeo.title,
      description: topicSeo.description,
      jsonLd: topicSeo.jsonLd || [],
      bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
        <h1>${escapeHtml(t.topic)} · IELTS Speaking Part 1</h1>
        <ul>${t.questions.map((q) => `<li><a href="/speaking/part-1/${t.slug}/${encodeURIComponent(q.id)}">${escapeHtml(q.q)}</a></li>`).join('')}</ul>
      </main>`,
    });

    for (const q of t.questions) {
      const qPath = `/speaking/part-1/${t.slug}/${encodeURIComponent(q.id)}`;
      prerenderQueue.push({
        routePath: qPath,
        title: formatSeoTitle(`${q.q} · ${t.topic}`),
        description: `IELTS Speaking Part 1 (${t.topic}): "${q.q}" Practice Think → Speak → Learn with Band 6 to Band 8 model answers.`,
        jsonLd: [
          buildBreadcrumbListJsonLd(SITE_URL, [
            { name: 'Home', path: '/' },
            { name: 'Part 1', path: '/speaking/part-1' },
            { name: t.topic, path: `/speaking/part-1/${t.slug}` },
            { name: q.q, path: qPath },
          ]),
          buildLearningResourceJsonLd(SITE_URL, {
            name: q.q,
            description: `IELTS Part 1 Question (${t.topic})`,
            path: qPath,
            learningResourceType: 'Practice Problem',
            about: t.topic,
          }),
        ],
        bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
          <p>Part 1 · ${escapeHtml(t.topic)}</p>
          <h1>${escapeHtml(q.q)}</h1>
          ${q.band6 ? `<section><h2>Band 6 Answer</h2><p>${escapeHtml(q.band6)}</p></section>` : ''}
          ${q.band8 ? `<section><h2>Band 8+ Answer</h2><p>${escapeHtml(q.band8)}</p></section>` : ''}
          ${q.tipBn ? `<p>${escapeHtml(q.tipBn)}</p>` : ''}
          <p><a href="/speaking/part-1/${t.slug}">All questions in ${escapeHtml(t.topic)}</a></p>
        </main>`,
      });
    }
  }

  // Part 2 Categories & Cue Cards
  for (const cat of part2) {
    prerenderQueue.push({
      routePath: `/speaking/part-2/${cat.slug}`,
      title: formatSeoTitle(`${cat.category} · Part 2`),
      description: `Practice ${cat.cards.length} IELTS Speaking Part 2 Cue Cards under ${cat.category}.`,
      jsonLd: [
        buildBreadcrumbListJsonLd(SITE_URL, [
          { name: 'Home', path: '/' },
          { name: 'Part 2', path: '/speaking/part-2' },
          { name: cat.category, path: `/speaking/part-2/${cat.slug}` },
        ]),
      ],
      bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
        <h1>${escapeHtml(cat.category)} Cue Cards</h1>
        <ul>${cat.cards.map((c) => `<li><a href="/speaking/part-2/${cat.slug}/${encodeURIComponent(c.id)}">${escapeHtml(c.title)}</a></li>`).join('')}</ul>
      </main>`,
    });

    for (const card of cat.cards) {
      const seo = buildPart2CardSeo(cat.category, cat.slug, card, SITE_URL);
      prerenderQueue.push({
        routePath: seo.path,
        title: seo.title,
        description: seo.description,
        jsonLd: seo.jsonLd || [],
        bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
          <p>Part 2 · ${escapeHtml(cat.category)}</p>
          <h1>${escapeHtml(card.prompt)}</h1>
          <ul>${card.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
          ${card.closing ? `<p>${escapeHtml(card.closing)}</p>` : ''}
          ${card.band6 ? `<section><h2>Band 6 Answer</h2><p>${escapeHtml(card.band6)}</p></section>` : ''}
          ${card.band8 ? `<section><h2>Band 8+ Answer</h2><p>${escapeHtml(card.band8)}</p></section>` : ''}
          <p><a href="/speaking/part-2/${cat.slug}">All cue cards in ${escapeHtml(cat.category)}</a></p>
        </main>`,
      });
    }
  }

  // Part 3 Topics & Questions
  for (const t of part3) {
    const topicSeo = buildPart3TopicSeo(t, SITE_URL);
    prerenderQueue.push({
      routePath: `/speaking/part-3/${t.slug}`,
      title: topicSeo.title,
      description: topicSeo.description,
      jsonLd: topicSeo.jsonLd || [],
      bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
        <h1>${escapeHtml(t.topic)} · IELTS Speaking Part 3</h1>
        <ul>${t.questions.map((q) => `<li><a href="/speaking/part-3/${t.slug}/${encodeURIComponent(q.id)}">${escapeHtml(q.q)}</a></li>`).join('')}</ul>
      </main>`,
    });

    for (const q of t.questions) {
      const qPath = `/speaking/part-3/${t.slug}/${encodeURIComponent(q.id)}`;
      prerenderQueue.push({
        routePath: qPath,
        title: formatSeoTitle(`${q.q} · ${t.topic}`),
        description: `IELTS Speaking Part 3 (${t.topic}): "${q.q}" Practice PEEL structure & Band 8+ model answers.`,
        jsonLd: [
          buildBreadcrumbListJsonLd(SITE_URL, [
            { name: 'Home', path: '/' },
            { name: 'Part 3', path: '/speaking/part-3' },
            { name: t.topic, path: `/speaking/part-3/${t.slug}` },
            { name: q.q, path: qPath },
          ]),
          buildLearningResourceJsonLd(SITE_URL, {
            name: q.q,
            description: `IELTS Part 3 Discussion (${t.topic})`,
            path: qPath,
            learningResourceType: 'Discussion Prompt',
            about: t.topic,
          }),
        ],
        bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
          <p>Part 3 · ${escapeHtml(t.topic)}</p>
          <h1>${escapeHtml(q.q)}</h1>
          ${q.band6 ? `<section><h2>Band 6 Answer</h2><p>${escapeHtml(q.band6)}</p></section>` : ''}
          ${q.band8 ? `<section><h2>Band 8+ Answer</h2><p>${escapeHtml(q.band8)}</p></section>` : ''}
          <p><a href="/speaking/part-3/${t.slug}">All questions in ${escapeHtml(t.topic)}</a></p>
        </main>`,
      });
    }
  }

  // Vocabulary Topics
  for (const v of [...coreVocab, ...speakingVocab]) {
    const vPath = `/vocabulary/${v.slug}`;
    prerenderQueue.push({
      routePath: vPath,
      title: formatSeoTitle(`${v.topic} · Vocabulary`),
      description: `Learn ${v.words.length} Band 6 to Band 8 vocabulary upgrades for ${v.topic} with Bengali meanings.`,
      jsonLd: [
        buildBreadcrumbListJsonLd(SITE_URL, [
          { name: 'Home', path: '/' },
          { name: 'Vocabulary', path: '/vocabulary' },
          { name: v.topic, path: vPath },
        ]),
        buildLearningResourceJsonLd(SITE_URL, {
          name: `${v.topic} — Band 6 to Band 8 Vocabulary`,
          description: `${v.words.length} IELTS lexical upgrades with Bengali meanings.`,
          path: vPath,
          learningResourceType: 'Vocabulary Deck',
          about: v.topic,
        }),
      ],
      bodyHtml: `<main class="mx-auto max-w-5xl px-4 py-8">
        <h1>${escapeHtml(v.topic)} · Band 6 → Band 8 Vocabulary</h1>
        <ul>${v.words.map((w) => `<li><strong>${escapeHtml(w.meaning)}</strong>: ${escapeHtml(w.b6)} → <strong>${escapeHtml(w.b8)}</strong></li>`).join('')}</ul>
      </main>`,
    });
  }

  // Write pre-rendered HTML files inside dist/
  let writtenCount = 0;
  for (const route of prerenderQueue) {
    const html = injectHeadTagsAndContent(templateHtml, route);
    const outFile =
      route.routePath === '/'
        ? distIndexPath
        : path.resolve(DIST_DIR, route.routePath.replace(/^\/+/, ''), 'index.html');
    writeFileEnsuringDir(outFile, html);
    writtenCount += 1;
  }

  console.log(
    `SEO build complete: ${sitemapEntries.length} sitemap URLs, ${writtenCount} pre-rendered HTML routes in dist/.`,
  );
}

main();
