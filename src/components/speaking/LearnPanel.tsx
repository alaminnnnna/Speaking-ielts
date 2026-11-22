import { memo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Sparkles, WifiOff } from 'lucide-react';
import type { Highlight } from '../../lib/types';
import type { SpeechSpeed } from '../../lib/speech';
import type { TranscriptAnalysis } from '../../lib/utils';
import { slugify } from '../../lib/utils';
import { EASE, gsap, isMotionReduced, useGSAP } from '../../lib/motion';
import { Tabs } from '../ui/Tabs';
import { InteractiveAnswerText } from './VocabChip';
import { ListenControls } from './ListenControls';
import { MakeItMine } from './MakeItMine';

interface LearnPanelProps {
  id: string;
  promptText: string;
  hasReadyModel: boolean;
  bandView: 'band8' | 'band6';
  onBandViewChange: (v: 'band8' | 'band6') => void;
  personalizedAnswer: string;
  rawAnswer: string;
  highlights: Highlight[];
  structure: string[];
  tipBn?: string;
  vocabTopics: string[];
  transcript: string;
  audioUrl: string | null;
  elapsed: number;
  isOnline?: boolean;
  analysis: TranscriptAnalysis;
  similarity: { score: number; matchedKeywords: string[] };
  ttsSupported: boolean;
  ttsOfflineUnavailable?: boolean;
  ttsSpeaking: boolean;
  ttsCharIndex: number;
  ttsSpeed: SpeechSpeed;
  ttsShadowIndex: number;
  onSpeedChange: (speed: SpeechSpeed) => void;
  onSpeak: () => void;
  onStop: () => void;
  onShadowChunk: (idx: number) => void;
}

export const LearnPanel = memo(function LearnPanel({
  id,
  promptText,
  hasReadyModel,
  bandView,
  onBandViewChange,
  personalizedAnswer,
  rawAnswer,
  highlights,
  structure,
  tipBn,
  vocabTopics,
  transcript,
  audioUrl,
  elapsed,
  isOnline = true,
  analysis,
  similarity,
  ttsSupported,
  ttsOfflineUnavailable = false,
  ttsSpeaking,
  ttsCharIndex,
  ttsSpeed,
  ttsShadowIndex,
  onSpeedChange,
  onSpeak,
  onStop,
  onShadowChunk,
}: LearnPanelProps) {
  const [showMine, setShowMine] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const answerWrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!rootRef.current) return;
      if (isMotionReduced()) {
        gsap.fromTo(rootRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2 });
        return;
      }
      gsap.fromTo(
        rootRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.52, ease: EASE.royal, clearProps: 'transform' },
      );
    },
    { scope: rootRef, dependencies: [id] },
  );

  useGSAP(
    () => {
      if (!answerWrapRef.current) return;
      if (isMotionReduced()) {
        gsap.fromTo(answerWrapRef.current, { opacity: 0.4 }, { opacity: 1, duration: 0.2 });
        return;
      }
      gsap.fromTo(
        answerWrapRef.current,
        { opacity: 0.35, y: 6 },
        { opacity: 1, y: 0, duration: 0.42, ease: EASE.royal, clearProps: 'transform' },
      );
    },
    { scope: answerWrapRef, dependencies: [bandView] },
  );

  return (
    <div ref={rootRef} className="space-y-5">
      {/* Transcript & Spoken Summary */}
      {(audioUrl || transcript.trim().length > 0) && (
        <div className="rounded-2xl bg-[#FAFAFA] p-4 sm:p-5">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Your Spoken Attempt
          </p>

          {audioUrl && <audio controls src={audioUrl} className="mt-3 w-full" />}

          {!isOnline && !transcript.trim() && (
            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#6B7280]">
              <WifiOff className="h-3.5 w-3.5 shrink-0" />
              <span>Transcript needs internet, your recording still works</span>
            </p>
          )}

          {transcript.trim().length > 0 && isOnline && (
            <div className="mt-3 space-y-2.5">
              <p className="text-sm leading-relaxed text-[#101828]">“{transcript}”</p>
              <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-[#6B7280]">
                <span>Words: {analysis.wordCount}</span>
                {analysis.wpm !== null && <span>Pace: ~{analysis.wpm} WPM</span>}
                <span>
                  Fillers:{' '}
                  <span className={analysis.fillerCount > 2 ? 'text-[#D92D20]' : 'text-[#12B76A]'}>
                    {analysis.fillerCount}
                  </span>
                </span>
                {elapsed > 0 && <span>Time: {elapsed}s</span>}
                {similarity.score > 0 && (
                  <span className="text-[#101828]">Keyword match: {similarity.score}%</span>
                )}
              </div>

              {analysis.upgradeHints.length > 0 && (
                <div className="pt-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                    Instant Band 6 → 8 Upgrades for Your Words
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {analysis.upgradeHints.map((h) => (
                      <div key={h.used} className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-[#6B7280] line-through">{h.used}</span>
                        <span>→</span>
                        <span className="rounded-md bg-[#FFD400] px-2 py-0.5 font-extrabold text-[#101828]">
                          {h.suggested}
                        </span>
                        <span className="font-bn text-[#6B7280]">({h.meaning})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Model Answer or Pending */}
      {hasReadyModel ? (
        <div className="space-y-4 rounded-2xl bg-white p-5 inner-highlight sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs
              layoutId={`band-tabs-${id}`}
              value={bandView}
              onChange={(v) => {
                onStop();
                onBandViewChange(v);
              }}
              options={[
                { id: 'band8', label: 'Band 8+ Model' },
                { id: 'band6', label: 'Band 6 Baseline' },
              ]}
            />

            {highlights.length > 0 && bandView === 'band8' && (
              <span className="text-xs font-semibold text-[#6B7280]">
                Hover or tap highlights for Bengali
              </span>
            )}
          </div>

          <div ref={answerWrapRef}>
            <InteractiveAnswerText
              text={personalizedAnswer}
              highlights={bandView === 'band8' ? highlights : []}
              charIndex={ttsCharIndex}
              speaking={ttsSpeaking}
            />
          </div>

          <ListenControls
            text={personalizedAnswer}
            supported={ttsSupported}
            offlineUnavailable={ttsOfflineUnavailable}
            speaking={ttsSpeaking}
            speed={ttsSpeed}
            shadowIndex={ttsShadowIndex}
            onSpeedChange={onSpeedChange}
            onSpeak={onSpeak}
            onStop={onStop}
            onShadowChunk={onShadowChunk}
          />

          {tipBn && (
            <div className="rounded-2xl bg-[#FFD400]/20 p-4">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#101828]">
                Examiner Tip (বাংলায়)
              </p>
              <p className="mt-1 font-bn text-sm font-medium text-[#101828]">{tipBn}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#FAFAFA] p-5">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#6B7280]" />
            <div>
              <p className="text-sm font-extrabold text-[#101828]">Model answer coming soon</p>
              <p className="mt-1 text-sm text-[#6B7280]">
                Use the recommended structure below and record your own answer to build fluency.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Answer Structure Steps */}
      {structure.length > 0 && (
        <div className="rounded-2xl bg-[#FAFAFA] p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Recommended Structure
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-bold text-[#101828]">
            {structure.map((step, i) => (
              <span key={step} className="inline-flex items-center gap-2">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FFD400] text-[11px] font-extrabold text-[#101828]">
                  {i + 1}
                </span>
                <span>{step}</span>
                {i < structure.length - 1 && (
                  <span aria-hidden="true" className="text-[#6B7280]">
                    →
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Connected Vocabulary + Make It Mine */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-haptic="select"
          onClick={() => setShowMine((v) => !v)}
          className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 text-xs font-bold text-[#101828] transition-colors hover:bg-[#FAFAFA]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{showMine ? 'Hide Make It Mine' : 'Make It Mine'}</span>
        </button>

        {vocabTopics.slice(0, 3).map((vt) => (
          <Link
            key={vt}
            to={`/vocabulary/${slugify(vt)}/browse`}
            className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-full bg-white px-4 text-xs font-bold text-[#6B7280] transition-colors hover:text-[#101828]"
          >
            Vocab: {vt}
          </Link>
        ))}
      </div>

      {showMine && <MakeItMine itemId={id} sampleText={rawAnswer || promptText} />}
    </div>
  );
});
