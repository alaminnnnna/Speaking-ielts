import { useMemo } from 'react';
import { CUSTOM_BLANK_DEFAULTS } from '../../lib/constants';
import { extractBlankTokens } from '../../lib/utils';
import { useProgress } from '../../store/useProgress';

interface MakeItMineProps {
  itemId: string;
  sampleText: string;
}

export function MakeItMine({ itemId, sampleText }: MakeItMineProps) {
  const customBlanks = useProgress((s) => s.customBlanks);
  const setCustomBlank = useProgress((s) => s.setCustomBlank);
  const notes = useProgress((s) => s.notes);
  const setNote = useProgress((s) => s.setNote);

  const tokens = useMemo(() => extractBlankTokens(sampleText), [sampleText]);

  return (
    <div className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-4 sm:p-5">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
          Make It Mine
        </p>
        <p className="text-sm font-bold text-[#101828]">
          Replace brackets with your real details & save personal story notes
        </p>
      </div>

      {tokens.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {tokens.map((tok) => (
            <label key={tok} className="block">
              <span className="mb-1 block text-xs font-bold text-[#6B7280]">{tok}</span>
              <input
                type="text"
                value={customBlanks[tok] ?? ''}
                onChange={(e) => setCustomBlank(tok, e.target.value)}
                placeholder={CUSTOM_BLANK_DEFAULTS[tok] ?? 'Type your personal detail...'}
                className="min-h-[42px] w-full rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm font-semibold text-[#101828] placeholder:font-normal placeholder:text-[#6B7280]/70 focus:border-[#101828] focus:outline-none"
              />
            </label>
          ))}
        </div>
      )}

      <label className="block">
        <span className="mb-1 block text-xs font-bold text-[#6B7280]">
          Your Personal Keywords / Story Angle (saved automatically in browser)
        </span>
        <textarea
          rows={3}
          value={notes[itemId] ?? ''}
          onChange={(e) => setNote(itemId, e.target.value)}
          placeholder="Jot down 3-4 real memories, names, or places from Bangladesh so you never freeze in the exam..."
          className="w-full rounded-xl border border-[#E5E7EB] bg-white p-3 text-sm text-[#101828] placeholder:text-[#6B7280]/70 focus:border-[#101828] focus:outline-none"
        />
      </label>
    </div>
  );
}
