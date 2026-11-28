import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search } from 'lucide-react';
import { ProgressRing } from '../ui/ProgressRing';
import type { TopicBrowserProps } from './TopicBrowser.desktop';
import { cn } from '../../lib/utils';

type FilterMode = 'all' | 'ready' | 'practised';

export function TopicBrowserMobile({
  kicker,
  heading,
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
    <div className="space-y-4">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
          {kicker}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#101828]">{heading}</h1>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          className="min-h-[44px] w-full rounded-full bg-white pl-10 pr-4 text-sm font-semibold text-[#101828] card-shadow placeholder:font-normal placeholder:text-[#6B7280] focus:outline-2 focus:outline-[#101828]"
        />
      </div>

      {showFilters && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'all' as const, label: `All (${items.length})` },
            {
              id: 'ready' as const,
              label: `Model Ready (${items.filter((i) => i.readyCount > 0).length})`,
            },
            {
              id: 'practised' as const,
              label: `Practised (${items.filter((i) => i.doneCount > 0).length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                'min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 text-xs font-extrabold transition-colors',
                filter === tab.id ? 'bg-[#FFD400] text-[#101828]' : 'bg-white text-[#6B7280]',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-2.5">
        {filtered.map((item) => {
          const pct = item.totalCount > 0 ? item.doneCount / item.totalCount : 0;
          return (
            <Link
              key={item.id}
              to={item.to}
              data-flip-source="topic-title"
              className="perf-list-item perf-card flex min-h-[68px] items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 inner-highlight card-shadow active:bg-[#FAFAFA]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <ProgressRing
                  progress={pct}
                  size={40}
                  strokeWidth={4}
                  label={`${item.doneCount}`}
                />
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-extrabold text-[#101828]">{item.title}</h2>
                  <p className="truncate text-xs font-semibold text-[#6B7280]">
                    {item.totalCount} prompts
                    {item.readyCount > 0 ? ` · ${item.readyCount} ready` : ''}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-[#6B7280]" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default TopicBrowserMobile;
