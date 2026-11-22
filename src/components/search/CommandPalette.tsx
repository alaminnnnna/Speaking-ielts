import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import { ArrowRight, BookOpen, MessageSquare, Mic, Search, X } from 'lucide-react';
import { searchStudio, type SearchHitGroup } from '../../lib/search';
import { useUI } from '../../store/useUI';
import { useHotkeys } from '../../hooks/useHotkeys';

const GROUP_ICONS: Record<SearchHitGroup, typeof Mic> = {
  'Part 1': MessageSquare,
  'Part 2': Mic,
  'Part 3': MessageSquare,
  Vocabulary: BookOpen,
};

export function CommandPalette() {
  const { commandOpen, setCommandOpen, toggleCommand } = useUI();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useHotkeys((e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      toggleCommand();
    } else if (e.key === 'Escape' && commandOpen) {
      setCommandOpen(false);
    }
  }, [commandOpen, toggleCommand, setCommandOpen]);

  useEffect(() => {
    if (!commandOpen) setQuery('');
  }, [commandOpen]);

  const results = useMemo(() => searchStudio(query, 24), [query]);

  if (!commandOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
    >
      <div
        onClick={() => setCommandOpen(false)}
        className="fixed inset-0 bg-[#101828]/45 backdrop-blur-[2px]"
      />

      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white shadow-2xl">
        <Command label="Search IELTS Speaking Studio" shouldFilter={false}>
          <div className="flex items-center gap-3 border-b border-[#E5E7EB] px-5 py-4">
            <Search className="h-5 w-5 shrink-0 text-[#6B7280]" />
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Search any Part 1, 2, 3 topic, question, or Bengali / English word..."
              className="w-full bg-transparent text-base font-semibold text-[#101828] placeholder:text-[#6B7280] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setCommandOpen(false)}
              aria-label="Close search"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#FAFAFA] text-[#101828] hover:bg-[#FFD400]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <Command.List className="max-h-[60dvh] overflow-y-auto p-3">
            {Object.values(results).every((arr) => arr.length === 0) && (
              <div className="py-10 text-center text-sm font-medium text-[#6B7280]">
                No matching questions or vocabulary pairs for “{query}”.
              </div>
            )}

            {(Object.keys(results) as SearchHitGroup[]).map((groupName) => {
              const items = results[groupName];
              if (!items.length) return null;
              const Icon = GROUP_ICONS[groupName];
              return (
                <Command.Group
                  key={groupName}
                  heading={groupName}
                  className="mb-3 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-extrabold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-[#6B7280]"
                >
                  {items.map((item) => (
                    <Command.Item
                      key={item.id}
                      value={`${groupName}-${item.id}`}
                      onSelect={() => {
                        setCommandOpen(false);
                        navigate(item.to);
                      }}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors aria-selected:bg-[#FFD400]/30 hover:bg-[#FAFAFA]"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#FAFAFA] text-[#101828]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-[#101828]">
                            {item.title}
                          </div>
                          <div className="truncate font-bn text-xs text-[#6B7280]">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#6B7280]" />
                    </Command.Item>
                  ))}
                </Command.Group>
              );
            })}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
