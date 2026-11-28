import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Search } from 'lucide-react';
import { part2Categories } from '../data';
import { buildBreadcrumbListJsonLd, getSiteUrl } from '../lib/seo';
import { useProgress } from '../store/useProgress';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { TopicBrowser, type TopicBrowserItem } from '../components/speaking/TopicBrowser';
import { SeoHead } from '../components/seo/SeoHead';

export function Part2CategoriesPage() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const practised = useProgress((s) => s.practised);
  const siteUrl = getSiteUrl();

  const categoryItems: TopicBrowserItem[] = useMemo(() => {
    const set = new Set(practised);
    return part2Categories.map((cat) => ({
      id: cat.id,
      slug: cat.slug,
      title: cat.category,
      subtitle: `${cat.cards.length} cue cards · ${cat.cards[0]?.subtopic ?? ''}`,
      totalCount: cat.cards.length,
      readyCount: cat.cards.filter((c) => c.status === 'ready').length,
      doneCount: cat.cards.filter((c) => set.has(c.id)).length,
      to: `/speaking/part-2/${cat.slug}`,
      searchText: cat.cards.map((c) => `${c.title} ${c.subtopic}`).join(' '),
    }));
  }, [practised]);

  const matchingCards = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return [];
    return part2Categories.flatMap((cat) =>
      cat.cards
        .filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.subtopic.toLowerCase().includes(q) ||
            c.bullets.some((b) => b.toLowerCase().includes(q)),
        )
        .map((c) => ({ category: cat, card: c })),
    );
  }, [deferredQuery]);

  return (
    <PageTransition>
      <SeoHead
        title="Part 2 Cue Cards"
        description={`Browse 141 IELTS Speaking Part 2 Cue Cards across ${part2Categories.length} categories with official 1-min prep + 2-min speak timers and Band 8 models.`}
        path="/speaking/part-2"
        jsonLd={[
          buildBreadcrumbListJsonLd(siteUrl, [
            { name: 'Home', path: '/' },
            { name: 'Speaking', path: '/speaking' },
            { name: 'Part 2 Cue Cards', path: '/speaking/part-2' },
          ]),
        ]}
      />
      <Breadcrumbs
        items={[
          { label: 'Speaking', to: '/speaking' },
          { label: 'Part 2 Cue Cards' },
        ]}
      />

      {query.trim() ? (
        <div className="space-y-5">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
              Part 2 · Search Results
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#101828]">
              {matchingCards.length} matching cue cards
            </h1>
          </div>

          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any cue card..."
              className="min-h-[44px] w-full rounded-full bg-white pl-10 pr-4 text-sm font-semibold text-[#101828] card-shadow focus:outline-2 focus:outline-[#101828]"
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            {matchingCards.map(({ category, card }) => (
              <Link
                key={card.id}
                to={`/speaking/part-2/${category.slug}/${card.id}`}
                className="rounded-3xl bg-white p-5 card-shadow transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between text-xs font-bold text-[#6B7280]">
                  <span>
                    {category.category} · {card.subtopic}
                  </span>
                  {card.status === 'ready' && (
                    <span className="inline-flex items-center gap-1 text-[#12B76A]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                    </span>
                  )}
                </div>
                <h2 className="mt-2 text-base font-extrabold text-[#101828]">{card.title}</h2>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump directly to any cue card (e.g. teacher, city, book)..."
              className="min-h-[44px] w-full rounded-full bg-white pl-10 pr-4 text-sm font-semibold text-[#101828] card-shadow placeholder:font-normal placeholder:text-[#6B7280] focus:outline-2 focus:outline-[#101828]"
            />
          </div>

          <TopicBrowser
            kicker="Part 2 · Long Turn (1m Prep + 2m Speak)"
            heading={`141 Part 2 Cue Cards across ${part2Categories.length} Categories`}
            description="Choose a category to practice cue cards one at a time with official 1m prep + 2m speak timers."
            searchPlaceholder="Filter categories..."
            items={categoryItems}
            showFilters={false}
          />
        </div>
      )}
    </PageTransition>
  );
}
