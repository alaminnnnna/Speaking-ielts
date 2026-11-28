import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Search } from 'lucide-react';
import { Tabs } from '../ui/Tabs';
import { ProgressRing } from '../ui/ProgressRing';

export interface TopicBrowserItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  totalCount: number;
  readyCount: number;
  doneCount: number;
  to: string;
  searchText: string;
}

export interface TopicBrowserProps {
  kicker: string;
  heading: string;
  description: string;
  searchPlaceholder: string;
  items: TopicBrowserItem[];
  showFilters?: boolean;
}

type FilterMode = 'all' | 'ready' | 'practised';

export function TopicBrowserDesktop({
  kicker,
  heading,
  description,
  searchPlaceholder,
  items,
  showFilters = true,
}: TopicBrowserProps) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [filter, setFilter] = useState<FilterMode>('all');

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'ready' && item.readyCount === 0) return false;
      if (filter === 'practised' && item.doneCount === 0) return false;
      if (!q) return true;
      return item.title.toLowerCase().includes(q) || item.searchText.toLowerCase().includes(q);
    });
  }, [items, deferredQuery, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            {kicker}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#101828]">
            {heading}
          </h1>
          <p className="mt-1.5 text-sm text-[#6B7280]">{description}</p>
        </div>

        {showFilters && (
          <Tabs
            layoutId={`browser-filter-${kicker}`}
            value={filter}
            onChange={setFilter}
            options={[
              { id: 'all', label: 'All', count: items.length },
              {
                id: 'ready',
                label: 'Model Ready',
                count: items.filter((i) => i.readyCount > 0).length,
              },
              {
                id: 'practised',
                label: 'Practised',
                count: items.filter((i) => i.doneCount > 0).length,
              },
            ]}
          />
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          className="min-h-[44px] w-full rounded-full bg-white pl-10 pr-4 text-sm font-semibold text-[#101828] card-shadow placeholder:font-normal placeholder:text-[#6B7280] focus:outline-2 focus:outline-[#101828]"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        {filtered.map((item, idx) => {
          const pct = item.totalCount > 0 ? item.doneCount / item.totalCount : 0;
          return (
            <Link
              key={item.id}
              to={item.to}
              data-flip-source="topic-title"
              className="perf-list-item perf-card group flex flex-col justify-between rounded-3xl bg-white p-5 inner-highlight card-shadow transition-transform hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-extrabold tabular-nums text-[#6B7280]">
                    {String(idx + 1).padStart(2, '0')} · {item.totalCount} items
                  </span>
                  <ProgressRing
                    progress={pct}
                    size={38}
                    strokeWidth={4}
                    label={`${item.doneCount}`}
                  />
                </div>

                <h2 className="mt-3 text-lg font-extrabold tracking-tight text-[#101828] group-hover:underline">
                  {item.title}
                </h2>
                <p className="mt-1 line-clamp-1 text-xs text-[#6B7280]">{item.subtitle}</p>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs font-bold">
                {item.readyCount > 0 ? (
                  <span className="inline-flex items-center gap-1 text-[#12B76A]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {item.readyCount} Band 8 ready
                  </span>
                ) : (
                  <span className="text-[#6B7280]">Prompt practice</span>
                )}
                <ArrowRight className="h-4 w-4 text-[#101828] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default TopicBrowserDesktop;
