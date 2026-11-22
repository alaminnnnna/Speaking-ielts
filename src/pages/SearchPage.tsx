import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { searchStudio, type SearchHitGroup } from '../lib/search';
import { usePageTitle } from '../hooks/usePageTitle';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';

export function SearchPage() {
  usePageTitle('Search Questions & Vocabulary');
  const [query, setQuery] = useState('');

  const grouped = useMemo(() => searchStudio(query, 40), [query]);

  return (
    <PageTransition>
      <Breadcrumbs items={[{ label: 'Search' }]} />

      <div className="max-w-2xl">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
          Global Studio Index
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#101828]">
          Search Questions, Cue Cards & Vocabulary
        </h1>

        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try 'hometown', 'environment', 'describe a book', or Bengali..."
            className="min-h-[48px] w-full rounded-full bg-white pl-11 pr-5 text-sm font-semibold text-[#101828] card-shadow placeholder:font-normal placeholder:text-[#6B7280] focus:outline-2 focus:outline-[#101828]"
          />
        </div>
      </div>

      <div className="mt-8 space-y-8">
        {(Object.keys(grouped) as SearchHitGroup[]).map((groupName) => {
          const hits = grouped[groupName];
          if (!hits.length) return null;
          return (
            <section key={groupName} className="space-y-3">
              <h2 className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                {groupName}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {hits.map((hit) => (
                  <Link
                    key={`${groupName}-${hit.id}`}
                    to={hit.to}
                    className="group flex items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4 card-shadow transition-transform hover:-translate-y-0.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-[#101828] group-hover:underline">
                        {hit.title}
                      </p>
                      <p className="mt-0.5 truncate font-bn text-xs text-[#6B7280]">
                        {hit.subtitle}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#6B7280] transition-transform group-hover:translate-x-1 group-hover:text-[#101828]" />
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </PageTransition>
  );
}
