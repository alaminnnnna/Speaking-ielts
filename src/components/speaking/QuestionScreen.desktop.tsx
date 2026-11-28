import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Timer,
  Volume2,
  WifiOff,
} from 'lucide-react';
import type { PracticeStep, QuestionPromptModel } from '../../lib/types';
import { getTopicCompletion, type QuestionNavContext } from '../../lib/selectors';
import { cn, formatTimer } from '../../lib/utils';
import { EASE, gsap, isMotionReduced } from '../../lib/motion';
import { usePracticeSession } from '../../hooks/usePracticeSession';
import { useHotkeys } from '../../hooks/useHotkeys';
import { useDirectionNavigate } from '../../hooks/useDirectionNavigate';
import { useProgress } from '../../store/useProgress';
import { useUI } from '../../store/useUI';
import { Breadcrumbs } from '../layout/Breadcrumbs';
import { CelebrationBanner } from '../ui/CelebrationBanner';
import { WaveformBar } from '../ui/WaveformBar';

const LearnPanel = lazy(() =>
  import('./LearnPanel').then((m) => ({ default: m.LearnPanel })),
);

const STEP_LABELS: { id: PracticeStep; label: string }[] = [
  { id: 'think', label: '1 · Think' },
  { id: 'speak', label: '2 · Speak' },
  { id: 'learn', label: '3 · Learn' },
];

export interface QuestionScreenVariantProps {
  prompt: QuestionPromptModel;
  navContext: QuestionNavContext;
}

export function QuestionScreenDesktop({ prompt, navContext }: QuestionScreenVariantProps) {
  const session = usePracticeSession(prompt, navContext);
  const directionNavigate = useDirectionNavigate();
  const practised = useProgress((s) => s.practised);
  const commandOpen = useUI((s) => s.commandOpen);
  const shortcutsOpen = useUI((s) => s.shortcutsOpen);
  const [prepTarget, setPrepTarget] = useState(prompt.part === 'part-2' ? 60 : 30);

  const tablistRef = useRef<HTMLDivElement>(null);
  const stepPillRef = useRef<HTMLSpanElement>(null);
  const stepBtnRefs = useRef<Map<PracticeStep, HTMLButtonElement>>(new Map());
  const firstStepMountRef = useRef(true);

  const BASE_STEP_PILL = 100;

  useLayoutEffect(() => {
    const list = tablistRef.current;
    const pill = stepPillRef.current;
    const activeBtn = stepBtnRefs.current.get(session.step);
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

  useEffect(() => {
    const def = prompt.part === 'part-2' ? 60 : 30;
    setPrepTarget(def);
    session.prepTimer.reset(def);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prompt.part, prompt.id]);

  useHotkeys(
    (e) => {
      if (commandOpen || shortcutsOpen) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        session.goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        session.goPrev();
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (session.step === 'think') {
          void session.handleStartSpeaking();
        } else if (session.step === 'speak') {
          void session.handleFinishSpeaking();
        } else {
          if (session.tts.speaking) session.tts.stop();
          else if (session.hasReadyModel) session.tts.speak(session.personalizedAnswer);
        }
      } else if (e.key.toLowerCase() === 'b') {
        if (session.step !== 'learn') session.goToStep('learn');
        session.setBandView(session.bandView === 'band8' ? 'band6' : 'band8');
      } else if (e.key.toLowerCase() === 'l') {
        if (session.tts.speaking) {
          session.tts.stop();
        } else if (session.step === 'learn' && session.hasReadyModel) {
          session.tts.speak(session.personalizedAnswer);
        } else {
          session.tts.speak(prompt.fullReadText);
        }
      } else if (e.key.toLowerCase() === 'f') {
        session.toggleFavourite();
      }
    },
    [commandOpen, shortcutsOpen, session, prompt.fullReadText],
  );

  const progressFraction = (navContext.index + 1) / Math.max(1, navContext.total);

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Speaking', to: '/speaking' },
          {
            label: prompt.partLabel,
            to: `/speaking/${prompt.part}`,
          },
          { label: prompt.topicTitle, to: prompt.topicRoute },
          { label: `${navContext.index + 1} of ${navContext.total}` },
        ]}
      />

      <div className="grid grid-cols-[240px_minmax(0,1fr)_264px] items-start gap-6">
        {/* LEFT PANE: Topic Question List */}
        <aside
          aria-label="Topic questions"
          data-lenis-prevent
          className="sticky top-20 max-h-[calc(100dvh-6.5rem)] overflow-y-auto rounded-3xl bg-white p-4 inner-highlight card-shadow"
        >
          <div className="px-2 pb-3">
            <Link
              to={prompt.topicRoute}
              data-transition="quick"
              className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#6B7280] hover:text-[#101828]"
            >
              ← {prompt.topicTitle}
            </Link>
            <p className="mt-1 text-xs font-bold text-[#6B7280]">
              {completion.doneCount} of {completion.totalCount} practised
            </p>
          </div>

          <ul className="space-y-1">
            {navContext.items.map((item) => {
              const isCurrent = item.id === prompt.id;
              const isDone = practised.includes(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    data-haptic="swipeCommit"
                    onClick={() =>
                      directionNavigate(
                        item.to,
                        item.index >= navContext.index ? 1 : -1,
                        'sibling',
                      )
                    }
                    className={cn(
                      'flex w-full items-start gap-2.5 rounded-2xl px-3 py-2.5 text-left text-xs font-bold transition-colors',
                      isCurrent
                        ? 'bg-[#FFD400] text-[#101828]'
                        : 'text-[#6B7280] hover:bg-[#FAFAFA] hover:text-[#101828]',
                    )}
                  >
                    <span className="mt-0.5 shrink-0 tabular-nums opacity-70">
                      {String(item.index + 1).padStart(2, '0')}
                    </span>
                    <span className="line-clamp-2 flex-1">{item.title}</span>
                    {isDone && (
                      <CheckCircle2
                        className={cn(
                          'mt-0.5 h-3.5 w-3.5 shrink-0',
                          isCurrent ? 'text-[#101828]' : 'text-[#12B76A]',
                        )}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* CENTER PANE: Clean Practice Stage */}
        <section className="min-w-0 space-y-5">
          {/* Progress header + 3-Step Stepper */}
          <div className="space-y-3 rounded-3xl bg-white p-5 inner-highlight card-shadow">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                {prompt.partLabel} · {prompt.topicTitle} · Question {navContext.index + 1} of{' '}
                {navContext.total}
              </p>

              <div
                ref={tablistRef}
                role="tablist"
                aria-label="Practice step"
                className="relative inline-flex rounded-full bg-[#FAFAFA] p-1"
              >
                <span
                  ref={stepPillRef}
                  aria-hidden="true"
                  style={{ width: 100, height: 100, transformOrigin: 'top left' }}
                  className="pointer-events-none absolute left-0 top-0 rounded-full bg-[#FFD400]"
                />

                {STEP_LABELS.map((s) => {
                  const active = session.step === s.id;
                  return (
                    <button
                      key={s.id}
                      ref={(el) => {
                        if (el) stepBtnRefs.current.set(s.id, el);
                        else stepBtnRefs.current.delete(s.id);
                      }}
                      role="tab"
                      type="button"
                      data-haptic="select"
                      aria-selected={active}
                      onClick={() => session.goToStep(s.id)}
                      className={cn(
                        'relative z-10 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors',
                        active ? 'text-[#101828]' : 'text-[#6B7280] hover:text-[#101828]',
                      )}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
              <div
                className="h-full origin-left rounded-full bg-[#FFD400] transition-transform duration-300"
                style={{ transform: `scaleX(${progressFraction})` }}
              />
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
            <div className="space-y-5">
              {/* Primary Prompt Card */}
              <div className="rounded-3xl bg-white p-7 inner-highlight card-shadow">
                <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
                  {prompt.partLabel} · {prompt.topicTitle}
                </p>

                <h1 className="mt-2 max-w-[70ch] text-2xl font-extrabold leading-snug tracking-tight text-[#101828] xl:text-3xl">
                  {prompt.promptText}
                </h1>

                {prompt.bullets && prompt.bullets.length > 0 && (
                  <ul className="mt-4 max-w-[65ch] space-y-2 rounded-2xl bg-[#FAFAFA] p-4 text-sm font-semibold text-[#101828]">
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
                  <p className="mt-3 max-w-[65ch] text-sm font-bold text-[#344054]">
                    {prompt.closing}
                  </p>
                )}

                {/* STEP 1: THINK */}
                {session.step === 'think' && (
                  <div className="mt-6 space-y-5">
                    <p className="text-xs font-semibold text-[#6B7280]">
                      Don&apos;t memorise. Learn the structure, then speak in your own words.
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        data-haptic="recordStart"
                        onClick={session.handleStartSpeaking}
                        className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-6 text-sm font-extrabold text-[#101828] transition-colors hover:bg-[#f2c800]"
                      >
                        <Mic className="h-4 w-4" />
                        <span>Start speaking</span>
                      </button>

                      <button
                        type="button"
                        data-haptic="select"
                        disabled={session.tts.offlineUnavailable}
                        onClick={() => session.tts.speak(prompt.fullReadText)}
                        className={cn(
                          'inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full bg-[#FAFAFA] px-5 text-sm font-bold text-[#101828] transition-colors hover:bg-[#E5E7EB]/60',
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
                        className="inline-flex min-h-[44px] items-center px-3 text-sm font-bold text-[#6B7280] underline decoration-[#E5E7EB] underline-offset-4 hover:text-[#101828]"
                      >
                        Show answer
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: SPEAK */}
                {session.step === 'speak' && (
                  <div className="mt-6 space-y-4 rounded-2xl bg-[#FAFAFA] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          data-haptic={session.recorder.recording ? 'recordStop' : 'recordStart'}
                          onClick={
                            session.recorder.recording
                              ? session.recorder.stop
                              : session.recorder.start
                          }
                          disabled={!session.recorder.supported}
                          className={cn(
                            'inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full px-6 text-sm font-extrabold transition-colors',
                            session.recorder.recording
                              ? 'bg-[#D92D20] text-white'
                              : 'bg-[#101828] text-white hover:bg-[#344054]',
                            !session.recorder.supported && 'cursor-not-allowed opacity-60',
                          )}
                        >
                          {session.recorder.recording ? (
                            <>
                              <Square className="h-4 w-4 fill-current" />
                              <span>Stop · {formatTimer(session.recorder.elapsed)}</span>
                            </>
                          ) : (
                            <>
                              <Mic className="h-4 w-4 text-[#FFD400]" />
                              <span>
                                {session.recorder.audioUrl ? 'Re-record' : 'Record answer'}
                              </span>
                            </>
                          )}
                        </button>

                        <WaveformBar active={session.recorder.recording} />
                      </div>

                      <div className="text-xs font-extrabold tabular-nums text-[#6B7280]">
                        {prompt.part === 'part-2'
                          ? `Speak goal · ${formatTimer(session.speakTimer.secondsLeft)}`
                          : `Elapsed · ${formatTimer(session.recorder.elapsed)}`}
                      </div>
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
                      placeholder="Speak aloud (live transcript fills automatically when online) or jot quick spoken phrases here..."
                      className="w-full rounded-2xl bg-white p-3.5 text-sm text-[#101828] placeholder:text-[#6B7280]/70 focus:outline-2 focus:outline-[#FFD400]"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-[#6B7280]">
                        {session.recorder.supported
                          ? 'Press Space anytime to finish and review Band 8+ model'
                          : 'Say it aloud, then continue to compare with Band 8+ model'}
                      </span>

                      <button
                        type="button"
                        data-haptic="recordStop"
                        onClick={session.handleFinishSpeaking}
                        className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-6 text-sm font-extrabold text-[#101828] transition-colors hover:bg-[#f2c800]"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Done · Compare Band 8+</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* STEP 3: LEARN */}
              {session.step === 'learn' && (
                <Suspense
                  fallback={
                    <div className="h-44 animate-pulse rounded-3xl bg-white p-6" />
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

              {/* Prev / Next Navigation Row */}
              <div className="flex items-center justify-between gap-4 pt-1">
                <button
                  type="button"
                  data-haptic="swipeCommit"
                  onClick={session.goPrev}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-white px-5 text-sm font-bold text-[#101828] inner-highlight card-shadow transition-colors hover:bg-[#FAFAFA]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{navContext.prevLabel}</span>
                </button>

                <button
                  type="button"
                  data-haptic="swipeCommit"
                  onClick={session.goNext}
                  className={cn(
                    'inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full px-6 text-sm font-extrabold transition-colors',
                    session.step === 'learn'
                      ? 'bg-[#FFD400] text-[#101828] hover:bg-[#f2c800]'
                      : 'bg-[#101828] text-white hover:bg-[#344054]',
                  )}
                >
                  <span>
                    {navContext.isLastInTopic ? 'Finish topic ✓' : navContext.nextLabel}
                  </span>
                  {!navContext.isLastInTopic && <ArrowRight className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* RIGHT PANE: Sticky Compact Tools Panel */}
        <aside
          aria-label="Practice tools"
          className="sticky top-20 space-y-4 rounded-3xl bg-white p-5 inner-highlight card-shadow"
        >
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
            Practice Tools
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-haptic="select"
              disabled={session.tts.offlineUnavailable}
              onClick={() =>
                session.tts.speaking
                  ? session.tts.stop()
                  : session.tts.speak(
                      session.step === 'learn' && session.hasReadyModel
                        ? session.personalizedAnswer
                        : prompt.fullReadText,
                    )
              }
              className={cn(
                'inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-2xl bg-[#FAFAFA] px-3 text-xs font-bold text-[#101828] hover:bg-[#FFD400]/40',
                session.tts.offlineUnavailable && 'cursor-not-allowed opacity-60',
              )}
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>{session.tts.speaking ? 'Stop' : 'Listen'}</span>
            </button>

            <button
              type="button"
              data-haptic={session.recorder.recording ? 'recordStop' : 'recordStart'}
              onClick={() =>
                session.recorder.recording
                  ? void session.recorder.stop()
                  : void session.handleStartSpeaking()
              }
              className={cn(
                'inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-2xl px-3 text-xs font-bold',
                session.recorder.recording
                  ? 'bg-[#D92D20] text-white'
                  : 'bg-[#FAFAFA] text-[#101828] hover:bg-[#FFD400]/40',
              )}
            >
              {session.recorder.recording ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>{formatTimer(session.recorder.elapsed)}</span>
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5" />
                  <span>Record</span>
                </>
              )}
            </button>
          </div>

          {/* Prep / Speak Timer */}
          <div className="rounded-2xl bg-[#FAFAFA] p-3.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#6B7280]">
                <Timer className="h-3.5 w-3.5" />
                <span>{prompt.part === 'part-2' ? '1m Prep' : 'Prep Timer'}</span>
              </span>
              <div className="flex items-center gap-1">
                {[30, 60].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    data-haptic="sliderTick"
                    onClick={() => {
                      setPrepTarget(sec);
                      session.prepTimer.reset(sec);
                    }}
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[11px] font-extrabold',
                      prepTarget === sec ? 'bg-[#FFD400] text-[#101828]' : 'text-[#6B7280]',
                    )}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between">
              <span className="text-xl font-extrabold tabular-nums text-[#101828]">
                {formatTimer(session.prepTimer.secondsLeft)}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-haptic="select"
                  aria-label={session.prepTimer.running ? 'Pause timer' : 'Start timer'}
                  onClick={
                    session.prepTimer.running ? session.prepTimer.pause : session.prepTimer.start
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#101828]"
                >
                  {session.prepTimer.running ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  data-haptic="tap"
                  aria-label="Reset timer"
                  onClick={() => session.prepTimer.reset(prepTarget)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#6B7280]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Scratchpad Notes */}
          <div>
            <label
              htmlFor="desktop-scratchpad"
              className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]"
            >
              Cue Keywords / Notes
            </label>
            <textarea
              id="desktop-scratchpad"
              data-lenis-prevent
              rows={4}
              value={session.noteText}
              onChange={(e) => session.setNoteText(e.target.value)}
              placeholder="Jot 3–4 keywords before you speak..."
              className="w-full rounded-2xl bg-[#FAFAFA] p-3 text-xs font-medium text-[#101828] placeholder:text-[#6B7280]/70 focus:outline-2 focus:outline-[#FFD400]"
            />
          </div>

          {/* Save & Practised status */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-haptic="select"
              onClick={session.toggleFavourite}
              aria-pressed={session.isFav}
              className={cn(
                'inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-colors',
                session.isFav
                  ? 'bg-[#FFD400] text-[#101828]'
                  : 'bg-[#FAFAFA] text-[#6B7280] hover:text-[#101828]',
              )}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{session.isFav ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              data-haptic="success"
              onClick={session.togglePractised}
              aria-pressed={session.isPractised}
              className={cn(
                'inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-colors',
                session.isPractised
                  ? 'bg-[#12B76A] text-white'
                  : 'bg-[#FAFAFA] text-[#6B7280] hover:text-[#101828]',
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{session.isPractised ? 'Done' : 'Mark done'}</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default QuestionScreenDesktop;
