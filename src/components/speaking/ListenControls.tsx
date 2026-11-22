import { useState } from 'react';
import { Square, Volume2, WifiOff } from 'lucide-react';
import { splitIntoShadowChunks, type SpeechSpeed } from '../../lib/speech';
import { cn } from '../../lib/utils';

interface ListenControlsProps {
  text: string;
  supported: boolean;
  offlineUnavailable?: boolean;
  speaking: boolean;
  speed: SpeechSpeed;
  shadowIndex: number;
  onSpeedChange: (speed: SpeechSpeed) => void;
  onSpeak: () => void;
  onStop: () => void;
  onShadowChunk: (index: number) => void;
}

const SPEEDS: SpeechSpeed[] = [0.85, 1, 1.15];

export function ListenControls({
  text,
  supported,
  offlineUnavailable = false,
  speaking,
  speed,
  shadowIndex,
  onSpeedChange,
  onSpeak,
  onStop,
  onShadowChunk,
}: ListenControlsProps) {
  const [shadowOpen, setShadowOpen] = useState(false);
  const chunks = splitIntoShadowChunks(text);

  if (!supported) {
    return (
      <p className="text-xs font-medium text-[#6B7280]">
        Audio speech synthesis is unavailable in this browser.
      </p>
    );
  }

  if (offlineUnavailable) {
    return (
      <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 py-2 text-xs font-semibold text-[#6B7280]">
        <WifiOff className="h-3.5 w-3.5 shrink-0" />
        <span>Offline voice unavailable on this device</span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-haptic="select"
          onClick={speaking ? onStop : onSpeak}
          className={cn(
            'inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-extrabold transition-colors',
            speaking
              ? 'bg-[#FFD400] text-[#101828]'
              : 'bg-[#101828] text-white hover:bg-[#344054]',
          )}
        >
          {speaking ? (
            <>
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>Stop Audio</span>
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 text-[#FFD400]" />
              <span>Listen (en-GB)</span>
            </>
          )}
        </button>

        <div className="inline-flex items-center rounded-full border border-[#E5E7EB] bg-[#FAFAFA] p-0.5">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              data-haptic="sliderTick"
              onClick={() => onSpeedChange(s)}
              className={cn(
                'min-h-[34px] whitespace-nowrap rounded-full px-2.5 text-xs font-bold transition-colors',
                speed === s
                  ? 'bg-white text-[#101828] shadow-xs'
                  : 'text-[#6B7280] hover:text-[#101828]',
              )}
            >
              {s}x
            </button>
          ))}
        </div>

        <button
          type="button"
          data-haptic="select"
          onClick={() => setShadowOpen((v) => !v)}
          className={cn(
            'inline-flex min-h-[40px] items-center whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-bold transition-colors',
            shadowOpen
              ? 'border-[#101828] bg-[#FFD400]/40 text-[#101828]'
              : 'border-[#E5E7EB] bg-white text-[#6B7280] hover:text-[#101828]',
          )}
        >
          Shadowing Mode ({chunks.length})
        </button>
      </div>

      {shadowOpen && chunks.length > 0 && (
        <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-4">
          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Tap any sentence to hear and repeat aloud
          </p>
          <div className="space-y-2">
            {chunks.map((chunk, idx) => (
              <button
                key={idx}
                type="button"
                data-haptic="select"
                onClick={() => onShadowChunk(idx)}
                className={cn(
                  'flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-sm transition-colors',
                  shadowIndex === idx
                    ? 'border-[#101828] bg-[#FFD400]/30 font-bold text-[#101828]'
                    : 'border-[#E5E7EB] bg-white text-[#101828] hover:border-[#101828]/40',
                )}
              >
                <span className="mt-0.5 text-xs font-extrabold tabular-nums text-[#6B7280]">
                  0{idx + 1}
                </span>
                <span>{chunk}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
