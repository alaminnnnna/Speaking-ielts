import { Suspense, lazy, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Square,
  Volume2,
  WifiOff,
} from 'lucide-react';
import type { PracticeStep } from '../../lib/types';
import { getTopicCompletion } from '../../lib/selectors';
import { cn, formatTimer } from '../../lib/utils';
import { EASE, gsap, isMotionReduced } from '../../lib/motion';
import { usePracticeSession } from '../../hooks/usePracticeSession';
import { useViewport } from '../../hooks/useViewport';
import { useProgress } from '../../store/useProgress';
import { SwipeDeck } from '../ui/SwipeDeck';
import { Sheet } from '../ui/Sheet';
import { CelebrationBanner } from '../ui/CelebrationBanner';
import { WaveformBar } from '../ui/WaveformBar';
import type { QuestionScreenVariantProps } from './QuestionScreen.desktop';

const LearnPanel = lazy(() =>
  import('./LearnPanel').then((m) => ({ default: m.LearnPanel })),
);

const STEP_ITEMS: { id: PracticeStep; label: string }[] = [
  { id: 'think', label: 'Think' },
  { id: 'speak', label: 'Speak' },
  { id: 'learn', label: 'Learn' },
];

export function QuestionScreenMobile({ prompt, navContext }: QuestionScreenVariantProps) {
  const session = usePracticeSession(prompt, navContext);
  const { isCoarsePointer } = useViewport();
  const practised = useProgress((s) => s.practised);
  const [toolsOpen, setToolsOpen] = useState(false);

  const tablistRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const tabBtnRefs = useRef<Map<PracticeStep, HTMLButtonElement>>(new Map());
  const firstStepMountRef = useRef(true);

  const BASE_STEP_PILL = 100;

  useLayoutEffect(() => {
    const list = tablistRef.current;
    const pill = pillRef.current;
    const activeBtn = tabBtnRefs.current.get(session.step);
    if (!list || !pill || !activeBtn) return;

    const lRect = list.getBoundingClientRect();
    const bRect = activeBtn.getBoundingClientRect();
    const x = bRect.left - lRect.left;
    const y = bRect.top - lRect.top;
    const scaleX = bRect.width / BASE_STEP_PILL;
    const scaleY = bRect.height / BASE_STEP_PILL;

    if (firstStepMountRef.current || isMotionReduced()) {
      firstStepMountRef.current = false;
      gsap.set(pill, { x, y, scaleX, scaleY, opacity: 1 });
      return;
    }

    gsap.to(pill, {
      x,
      y,
      scaleX,
      scaleY,
      duration: 0.45,
      ease: EASE.royal,
      force3D: true,
      overwrite: 'auto',
    });
  }, [session.step]);

  const completion = getTopicCompletion(
    navContext.items.map((i) => i.id),
    practised,
  );
  const progressFraction = (navContext.index + 1) / Math.max(1, navContext.total);

  return (
    <div className="space-y-4">
      {/* Compact Header & Progress */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#6B7280]">
          <span className="truncate">
            {prompt.partLabel} · {prompt.topicTitle}
          </span>
          <span className="shrink-0 tabular-nums text-[#101828]">
            {navContext.index + 1} of {navContext.total}
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
          <div
            className="h-full origin-left rounded-full bg-[#FFD400] transition-transform duration-300"
            style={{ transform: `scaleX(${progressFraction})` }}
          />
        </div>

        {/* 3-Step Compact Stepper */}
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Practice flow step"
          className="relative grid grid-cols-3 rounded-full bg-white p-1"
        >
          <span
            ref={pillRef}
            aria-hidden="true"
            style={{ width: 100, height: 100, transformOrigin: 'top left' }}
            className="pointer-events-none absolute left-0 top-0 rounded-full bg-[#FFD400]"
          />

          {STEP_ITEMS.map((s) => {
            const active = session.step === s.id;
            return (
              <button
                key={s.id}
                ref={(el) => {
                  if (el) tabBtnRefs.current.set(s.id, el);
                  else tabBtnRefs.current.delete(s.id);
                }}
                role="tab"
                type="button"
                data-haptic="select"
                aria-selected={active}
                onClick={() => session.goToStep(s.id)}
                className={cn(
                  'relative z-10 min-h-[36px] rounded-full text-xs font-extrabold transition-colors',
                  active ? 'text-[#101828]' : 'text-[#6B7280]',
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {session.showCelebration ? (
        <CelebrationBanner
          topicTitle={prompt.topicTitle}
          doneCount={completion.doneCount}
          totalCount={completion.totalCount}
          nextTopicTitle={navContext.nextTopicTitle}
          onNextTopic={session.goNextTopic}
          onReviewTopic={session.exitToTopic}
        />
      ) : (
        <SwipeDeck
          enabled={isCoarsePointer || true}
          onSwipeLeft={session.goNext}
          onSwipeRight={session.goPrev}
          onPullDown={session.exitToTopic}
        >
          <div className="space-y-4">
            {/* Clean Full-Width Question Card */}
            <article className="rounded-3xl bg-white p-5 inner-highlight card-shadow">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                {prompt.partLabel} · Question {navContext.index + 1}
              </p>

              <h1 className="mt-2 text-xl font-extrabold leading-snug tracking-tight text-[#101828]">
                {prompt.promptText}
              </h1>

              {prompt.bullets && prompt.bullets.length > 0 && (
                <ul className="mt-4 space-y-2 rounded-2xl bg-[#FAFAFA] p-4 text-sm font-semibold text-[#101828]">
                  {prompt.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#FFD400]"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {prompt.closing && (
                <p className="mt-3 text-sm font-bold text-[#344054]">{prompt.closing}</p>
              )}

              {/* STEP 1: THINK */}
              {session.step === 'think' && (
                <div className="mt-5 space-y-4">
                  <p className="text-xs font-medium text-[#6B7280]">
                    Don&apos;t memorise. Think of 2 key ideas, then speak aloud.
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      data-haptic="select"
                      disabled={session.tts.offlineUnavailable}
                      onClick={() => session.tts.speak(prompt.fullReadText)}
                      className={cn(
                        'inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-[#FAFAFA] px-4 text-xs font-bold text-[#101828]',
                        session.tts.offlineUnavailable && 'cursor-not-allowed opacity-60',
                      )}
                    >
                      <Volume2 className="h-4 w-4" />
                      <span>
                        {session.tts.offlineUnavailable ? 'Voice offline' : 'Listen question'}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-haptic="select"
                      onClick={() => session.goToStep('learn')}
                      className="inline-flex min-h-[44px] items-center px-3 text-xs font-bold text-[#6B7280] underline underline-offset-4"
                    >
                      Show answer
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: SPEAK */}
              {session.step === 'speak' && (
                <div className="mt-5 space-y-3 rounded-2xl bg-[#FAFAFA] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <WaveformBar active={session.recorder.recording} />
                    <span className="text-xs font-extrabold tabular-nums text-[#101828]">
                      {prompt.part === 'part-2'
                        ? `Goal ${formatTimer(session.speakTimer.secondsLeft)}`
                        : formatTimer(session.recorder.elapsed)}
                    </span>
                  </div>

                  {!session.recorder.isOnline && (
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-[#6B7280]">
                      <WifiOff className="h-3.5 w-3.5 shrink-0" />
                      <span>Transcript needs internet, your recording still works</span>
                    </p>
                  )}

                  {session.recorder.error && (
                    <p className="text-xs font-semibold text-[#D92D20]">
                      {session.recorder.error}
                    </p>
                  )}

                  <textarea
                    rows={3}
                    data-lenis-prevent
                    value={session.recorder.transcript}
                    onChange={(e) => session.recorder.setTranscript(e.target.value)}
                    placeholder="Speak aloud or type quick spoken notes..."
                    className="w-full rounded-2xl bg-white p-3 text-sm text-[#101828] placeholder:text-[#6B7280]/70 focus:outline-2 focus:outline-[#FFD400]"
                  />
                </div>
              )}
            </article>

            {/* STEP 3: LEARN */}
            {session.step === 'learn' && (
              <Suspense
                fallback={
                  <div className="h-44 animate-pulse rounded-3xl bg-white p-5" />
                }
              >
                <LearnPanel
                  id={prompt.id}
                  promptText={prompt.promptText}
                  hasReadyModel={session.hasReadyModel}
                  bandView={session.bandView}
                  onBandViewChange={session.setBandView}
                  personalizedAnswer={session.personalizedAnswer}
                  rawAnswer={session.rawAnswer}
                  highlights={prompt.highlights}
                  structure={prompt.structure}
                  tipBn={prompt.tipBn}
                  vocabTopics={prompt.vocabTopics}
                  transcript={session.recorder.transcript}
                  audioUrl={session.recorder.audioUrl}
                  elapsed={session.recorder.elapsed}
                  isOnline={session.recorder.isOnline}
                  analysis={session.analysis}
                  similarity={session.similarity}
                  ttsSupported={session.tts.supported}
                  ttsOfflineUnavailable={session.tts.offlineUnavailable}
                  ttsSpeaking={session.tts.speaking}
                  ttsCharIndex={session.tts.charIndex}
                  ttsSpeed={session.tts.speed}
                  ttsShadowIndex={session.tts.shadowIndex}
                  onSpeedChange={session.tts.setSpeed}
                  onSpeak={() => session.tts.speak(session.personalizedAnswer)}
                  onStop={session.tts.stop}
                  onShadowChunk={(idx) =>
                    session.tts.speakShadowChunk(session.personalizedAnswer, idx)
                  }
                />
              </Suspense>
            )}

            <p className="text-center text-[11px] font-semibold text-[#6B7280]">
              Swipe left/right between questions · Pull down from top to topic list
            </p>
          </div>
        </SwipeDeck>
      )}

      {/* Thumb-Zone Bottom Practice Dock */}
      {!session.showCelebration && (
        <div className="nav-glass fixed inset-x-0 bottom-0 z-40 border-t border-[#E5E7EB] px-3 pt-2.5 pb-safe">
          <div className="mx-auto flex max-w-md items-center justify-between gap-2">
            <button
              type="button"
              data-haptic="swipeCommit"
              onClick={session.goPrev}
              aria-label={navContext.prevLabel}
              className="inline-flex min-h-[46px] min-w-[46px] items-center justify-center rounded-full bg-[#FAFAFA] px-3 text-xs font-bold text-[#101828]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            {session.step === 'think' && (
              <button
                type="button"
                data-haptic="recordStart"
                onClick={session.handleStartSpeaking}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-5 text-sm font-extrabold text-[#101828]"
              >
                <Mic className="h-4 w-4" />
                <span>Start speaking</span>
              </button>
            )}

            {session.step === 'speak' && (
              <button
                type="button"
                data-haptic="recordStop"
                onClick={session.handleFinishSpeaking}
                className={cn(
                  'inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-sm font-extrabold',
                  session.recorder.recording
                    ? 'bg-[#D92D20] text-white'
                    : 'bg-[#FFD400] text-[#101828]',
                )}
              >
                {session.recorder.recording ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    <span>Done · {formatTimer(session.recorder.elapsed)}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Done · View Model</span>
                  </>
                )}
              </button>
            )}

            {session.step === 'learn' && (
              <button
                type="button"
                data-haptic="swipeCommit"
                onClick={session.goNext}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-5 text-sm font-extrabold text-[#101828]"
              >
                <span>{navContext.isLastInTopic ? 'Finish topic' : 'Next question'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              data-haptic="tap"
              onClick={() => setToolsOpen(true)}
              aria-label="Open practice tools"
              className="inline-flex min-h-[46px] min-w-[46px] items-center justify-center rounded-full bg-[#FAFAFA] px-3 text-xs font-bold text-[#101828]"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Tools Bottom Sheet */}
      <Sheet open={toolsOpen} onClose={() => setToolsOpen(false)} title="Practice Tools">
        <div className="space-y-4">
          {/* Timer */}
          <div className="flex items-center justify-between rounded-2xl bg-[#FAFAFA] p-4">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6B7280]">
                Prep Timer
              </p>
              <p className="text-xl font-extrabold tabular-nums text-[#101828]">
                {formatTimer(session.prepTimer.secondsLeft)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-haptic="select"
                onClick={
                  session.prepTimer.running ? session.prepTimer.pause : session.prepTimer.start
                }
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#101828] text-white"
                aria-label={session.prepTimer.running ? 'Pause timer' : 'Start timer'}
              >
                {session.prepTimer.running ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                data-haptic="tap"
                onClick={() => session.prepTimer.reset(prompt.part === 'part-2' ? 60 : 30)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#101828]"
                aria-label="Reset timer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-wider text-[#6B7280]">
              Cue Keywords / Notes
            </label>
            <textarea
              rows={3}
              data-lenis-prevent
              value={session.noteText}
              onChange={(e) => session.setNoteText(e.target.value)}
              placeholder="Write 3–4 keywords before speaking..."
              className="w-full rounded-2xl bg-[#FAFAFA] p-3 text-sm text-[#101828] focus:outline-2 focus:outline-[#FFD400]"
            />
          </div>

          {/* Save & Practised & Topic Link */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              data-haptic="select"
              onClick={session.toggleFavourite}
              className={cn(
                'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full text-xs font-extrabold',
                session.isFav ? 'bg-[#FFD400] text-[#101828]' : 'bg-[#FAFAFA] text-[#101828]',
              )}
            >
              <Bookmark className="h-4 w-4" />
              <span>{session.isFav ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              data-haptic="success"
              onClick={session.togglePractised}
              className={cn(
                'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full text-xs font-extrabold',
                session.isPractised
                  ? 'bg-[#12B76A] text-white'
                  : 'bg-[#FAFAFA] text-[#101828]',
              )}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{session.isPractised ? 'Practised' : 'Mark Done'}</span>
            </button>
          </div>

          <button
            type="button"
            data-haptic="tap"
            onClick={() => {
              setToolsOpen(false);
              session.exitToTopic();
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#101828] text-xs font-extrabold text-white"
          >
            All questions in {prompt.topicTitle}
          </button>
        </div>
      </Sheet>
    </div>
  );
}

export default QuestionScreenMobile;
