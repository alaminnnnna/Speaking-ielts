import { useMemo, useState } from 'react';
import { Bookmark, Check } from 'lucide-react';
import type { Highlight } from '../../lib/types';
import { Sheet } from '../ui/Sheet';
import { useProgress } from '../../store/useProgress';
import { useViewport } from '../../hooks/useViewport';

interface InteractiveAnswerTextProps {
  text: string;
  highlights: Highlight[];
  charIndex?: number;
  speaking?: boolean;
}

interface TextSegment {
  text: string;
  highlight?: Highlight;
  startOffset: number;
}

function buildSegments(text: string, highlights: Highlight[]): TextSegment[] {
  if (!highlights.length) {
    return [{ text, startOffset: 0 }];
  }

  const lowerText = text.toLowerCase();
  const matches: { start: number; end: number; highlight: Highlight }[] = [];

  for (const hl of highlights) {
    const target = hl.phrase.trim().toLowerCase();
    if (!target) continue;
    let from = 0;
    while (from < lowerText.length) {
      const idx = lowerText.indexOf(target, from);
      if (idx === -1) break;
      const overlaps = matches.some((m) => idx < m.end && idx + target.length > m.start);
      if (!overlaps) {
        matches.push({ start: idx, end: idx + target.length, highlight: hl });
        break;
      }
      from = idx + target.length;
    }
  }

  matches.sort((a, b) => a.start - b.start);

  const segments: TextSegment[] = [];
  let cursor = 0;
  for (const m of matches) {
    if (m.start > cursor) {
      segments.push({ text: text.slice(cursor, m.start), startOffset: cursor });
    }
    segments.push({
      text: text.slice(m.start, m.end),
      highlight: m.highlight,
      startOffset: m.start,
    });
    cursor = m.end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), startOffset: cursor });
  }
  return segments;
}

function renderWordsWithKaraoke(
  slice: string,
  baseOffset: number,
  charIndex: number,
  speaking: boolean,
) {
  if (!speaking || charIndex < 0) return slice;
  const tokens = slice.split(/(\s+)/);
  let pos = baseOffset;
  return tokens.map((tok, i) => {
    const start = pos;
    const end = pos + tok.length;
    pos = end;
    const isWhitespace = /^\s+$/.test(tok);
    const active = !isWhitespace && charIndex >= start && charIndex < end + 1;
    if (active) {
      return (
        <span key={`${start}-${i}`} className="karaoke-active">
          {tok}
        </span>
      );
    }
    return tok;
  });
}

export function InteractiveAnswerText({
  text,
  highlights,
  charIndex = -1,
  speaking = false,
}: InteractiveAnswerTextProps) {
  const [activeHighlight, setActiveHighlight] = useState<Highlight | null>(null);
  const [hoverPhrase, setHoverPhrase] = useState<string | null>(null);
  const { isDesktop } = useViewport();
  const vocabWeak = useProgress((s) => s.vocabWeak);
  const toggleVocabWeak = useProgress((s) => s.toggleVocabWeak);

  const paragraphs = useMemo(() => text.split(/\n\n+/), [text]);
  let runningOffset = 0;

  const activeKey = activeHighlight ? `phrase:${activeHighlight.phrase.toLowerCase()}` : '';
  const isSaved = activeKey ? vocabWeak.includes(activeKey) : false;

  return (
    <>
      <div className="space-y-3 text-[15px] leading-[1.75] text-[#101828] sm:text-base">
        {paragraphs.map((para, pIdx) => {
          const paraOffset = runningOffset;
          runningOffset += para.length + 2;
          const segs = buildSegments(para, highlights);
          return (
            <p key={pIdx}>
              {segs.map((seg, sIdx) => {
                const absOffset = paraOffset + seg.startOffset;
                if (seg.highlight) {
                  const hl = seg.highlight;
                  const isHovered = isDesktop && hoverPhrase === hl.phrase;
                  return (
                    <span
                      key={`${pIdx}-${sIdx}`}
                      className="relative inline-block"
                      onMouseEnter={() => isDesktop && setHoverPhrase(hl.phrase)}
                      onMouseLeave={() => isDesktop && setHoverPhrase(null)}
                    >
                      <button
                        type="button"
                        aria-expanded={activeHighlight?.phrase === hl.phrase}
                        onClick={() => setActiveHighlight(hl)}
                        className="vocab-chip-btn mx-0.5 text-left"
                      >
                        {renderWordsWithKaraoke(seg.text, absOffset, charIndex, speaking)}
                      </button>

                      {isHovered && (
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-56 -translate-x-1/2 rounded-2xl bg-[#101828] px-3.5 py-2.5 text-left text-xs text-white card-shadow"
                        >
                          <span className="block font-bn text-sm font-bold text-[#FFD400]">
                            {hl.bn}
                          </span>
                          {hl.band6alt && (
                            <span className="mt-0.5 block text-[11px] text-white/75">
                              Instead of: {hl.band6alt}
                            </span>
                          )}
                        </span>
                      )}
                    </span>
                  );
                }
                return (
                  <span key={`${pIdx}-${sIdx}`}>
                    {renderWordsWithKaraoke(seg.text, absOffset, charIndex, speaking)}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>

      <Sheet
        open={Boolean(activeHighlight)}
        onClose={() => setActiveHighlight(null)}
        title="Band 8+ Expression"
      >
        {activeHighlight && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#FAFAFA] p-4">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                Upgrade Phrase
              </p>
              <p className="mt-1 text-xl font-extrabold tracking-tight text-[#101828]">
                {activeHighlight.phrase}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                Bengali Meaning
              </p>
              <p className="mt-1 font-bn text-lg font-bold text-[#101828]">
                {activeHighlight.bn}
              </p>
            </div>

            {activeHighlight.band6alt && (
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                  Instead of Band 6
                </p>
                <p className="mt-1 text-sm font-semibold text-[#6B7280] line-through decoration-[#D92D20]/60">
                  {activeHighlight.band6alt}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => toggleVocabWeak(activeKey)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#101828] px-5 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-[#344054]"
            >
              {isSaved ? (
                <>
                  <Check className="h-4 w-4 text-[#FFD400]" />
                  <span>Saved to Practice List</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4 text-[#FFD400]" />
                  <span>Save to Practice List</span>
                </>
              )}
            </button>
          </div>
        )}
      </Sheet>
    </>
  );
}
