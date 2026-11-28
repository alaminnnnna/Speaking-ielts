import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mic,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import { MOCK_STEP_ORDER, getMockStepDetails } from '../lib/selectors';
import type { MockSessionStepId } from '../lib/types';
import { cn, formatTimer } from '../lib/utils';
import { useTTS } from '../hooks/useTTS';
import { useRecorder } from '../hooks/useRecorder';
import { useTimer } from '../hooks/useTimer';
import { useDirectionNavigate } from '../hooks/useDirectionNavigate';
import { useProgress } from '../store/useProgress';
import { PageTransition } from '../components/layout/PageTransition';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { WaveformBar } from '../components/ui/WaveformBar';
import { SeoHead } from '../components/seo/SeoHead';

function parseNumericSeed(sessionId: string): number {
  const digits = sessionId.replace(/\D/g, '');
  const parsed = Number(digits);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 20261122;
}

export function MockTestStepPage() {
  const { sessionId = 'mock-1', step = 'part1-1' } = useParams();
  const directionNavigate = useDirectionNavigate();
  const tts = useTTS();
  const recorder = useRecorder();

  const existingSession = useProgress((s) => s.mockSessions[sessionId]);
  const createMockSession = useProgress((s) => s.createMockSession);
  const updateMockSession = useProgress((s) => s.updateMockSession);
  const recordMockSession = useProgress((s) => s.recordMockSession);

  const validStep: MockSessionStepId = MOCK_STEP_ORDER.includes(step as MockSessionStepId)
    ? (step as MockSessionStepId)
    : 'part1-1';

  const seed = existingSession?.seed ?? parseNumericSeed(sessionId);
  const details = getMockStepDetails(seed, validStep);
  const { examSet, stepIndex, totalPromptSteps, prevStep, nextStep } = details;

  const [selfRating, setSelfRating] = useState(existingSession?.selfRating ?? 7.5);
  const [subStep, setSubStep] = useState<'think' | 'speak'>('think');
  const [savedLog, setSavedLog] = useState(Boolean(existingSession?.completedAt));
  const prepTimer = useTimer(60);
  const speakTimer = useTimer(120);

  // Ensure session record exists if direct-linked
  useEffect(() => {
    if (!existingSession) {
      createMockSession(sessionId, seed);
    }
  }, [existingSession, createMockSession, sessionId, seed]);

  // Reset per-step controls when route step changes
  useEffect(() => {
    tts.stop();
    setSubStep('think');
    prepTimer.reset(60);
    speakTimer.reset(120);
    recorder.setTranscript(existingSession?.transcripts?.[validStep] ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [validStep, sessionId]);

  const currentPrompt = (() => {
    if (validStep.startsWith('part1-')) {
      const idx = Math.max(0, Math.min(3, Number(validStep.split('-')[1]) - 1));
      const item = examSet.part1[idx];
      return {
        partLabel: `Part 1 · Question ${idx + 1} of 4`,
        topicLabel: item.topic.topic,
        text: item.question.q,
        bullets: undefined,
        closing: undefined,
      };
    }
    if (validStep === 'part2') {
      return {
        partLabel: 'Part 2 · Long Turn Cue Card',
        topicLabel: examSet.part2.category.category,
        text: examSet.part2.card.prompt,
        bullets: examSet.part2.card.bullets,
        closing: examSet.part2.card.closing,
      };
    }
    if (validStep.startsWith('part3-')) {
      const idx = Math.max(0, Math.min(3, Number(validStep.split('-')[1]) - 1));
      const item = examSet.part3[idx];
      return {
        partLabel: `Part 3 · Question ${idx + 1} of 4`,
        topicLabel: item.topic.topic,
        text: item.question.q,
        bullets: undefined,
        closing: undefined,
      };
    }
    return null;
  })();

  const handleStepNext = async () => {
    if (recorder.recording) await recorder.stop();
    tts.stop();
    const totalElapsed = (existingSession?.elapsedSec ?? 0) + recorder.elapsed;
    updateMockSession(sessionId, {
      elapsedSec: totalElapsed,
      transcripts: { [validStep]: recorder.transcript },
    });

    if (nextStep === 'summary' && !savedLog) {
      updateMockSession(sessionId, { completedAt: Date.now(), selfRating });
      recordMockSession({
        durationSec: Math.max(60, totalElapsed),
        p1Count: examSet.part1.length,
        p2Id: examSet.part2.card.id,
        p3Count: examSet.part3.length,
        selfRating,
      });
      setSavedLog(true);
    }

    if (nextStep) {
      directionNavigate(`/speaking/mock-test/${sessionId}/${nextStep}`, 1);
    }
  };

  const handleStepPrev = async () => {
    if (recorder.recording) await recorder.stop();
    tts.stop();
    if (prevStep) {
      directionNavigate(`/speaking/mock-test/${sessionId}/${prevStep}`, -1);
    } else {
      directionNavigate('/speaking/mock-test', -1);
    }
  };

  const handleBeginSpeak = async () => {
    setSubStep('speak');
    if (validStep === 'part2') {
      prepTimer.pause();
      speakTimer.reset(120);
      speakTimer.start();
    }
    if (recorder.supported && !recorder.recording) {
      await recorder.start();
    }
  };

  if (validStep === 'summary') {
    const finalElapsed = existingSession?.elapsedSec ?? 0;
    return (
      <PageTransition key="summary" directional>
        <SeoHead
          title={`Mock Summary · ${validStep.toUpperCase()}`}
          description="Review your IELTS Speaking mock exam transcript and Band 8+ model answers."
          path={`/speaking/mock-test/${sessionId}/summary`}
          noindex
        />
        <Breadcrumbs
          items={[
            { label: 'Speaking', to: '/speaking' },
            { label: 'Mock Test', to: '/speaking/mock-test' },
            { label: 'Summary' },
          ]}
        />

        <div className="space-y-6">
          <section className="rounded-3xl bg-white p-7 card-shadow sm:p-9">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#12B76A]">
              Mock Exam Complete
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#101828]">
              Review Your Exam Prompts · {formatTimer(finalElapsed)}
            </h1>
            <p className="mt-2 text-sm text-[#6B7280]">
              During the exam, model answers stayed hidden. Now inspect every Part 1, Part 2, and
              Part 3 Band 8+ model answer below.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#101828]">
                <span>Self Band Estimate:</span>
                <select
                  value={selfRating}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setSelfRating(val);
                    updateMockSession(sessionId, { selfRating: val });
                  }}
                  className="min-h-[40px] rounded-full bg-[#FAFAFA] px-4 text-xs font-extrabold"
                >
                  {[6, 6.5, 7, 7.5, 8, 8.5].map((b) => (
                    <option key={b} value={b}>
                      Band {b.toFixed(1)}
                    </option>
                  ))}
                </select>
              </label>

              <Link
                to={`/speaking/part-2/${examSet.part2.category.slug}/${examSet.part2.card.id}`}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-5 text-sm font-extrabold text-[#101828]"
              >
                <span>Open Cue Card Model Answer</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/speaking/mock-test"
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-[#101828] px-5 text-sm font-extrabold text-white"
              >
                <RotateCcw className="h-4 w-4 text-[#FFD400]" />
                <span>New Mock Exam</span>
              </Link>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-[#101828]">Part 1 Prompts</h2>
            {examSet.part1.map((item, i) => (
              <div key={item.question.id} className="rounded-3xl bg-white p-5 card-shadow">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
                  Part 1 · Q{i + 1} · {item.topic.topic}
                </p>
                <p className="mt-1 text-base font-extrabold text-[#101828]">{item.question.q}</p>
                {item.question.band8 && (
                  <p className="mt-2.5 rounded-2xl bg-[#FAFAFA] p-3.5 text-sm text-[#101828]">
                    {item.question.band8}
                  </p>
                )}
              </div>
            ))}

            <h2 className="pt-2 text-xl font-extrabold text-[#101828]">Part 3 Prompts</h2>
            {examSet.part3.map((item, i) => (
              <div key={item.question.id} className="rounded-3xl bg-white p-5 card-shadow">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
                  Part 3 · Q{i + 1} · {item.topic.topic}
                </p>
                <p className="mt-1 text-base font-extrabold text-[#101828]">{item.question.q}</p>
                {item.question.band8 && (
                  <p className="mt-2.5 rounded-2xl bg-[#FAFAFA] p-3.5 text-sm text-[#101828]">
                    {item.question.band8}
                  </p>
                )}
              </div>
            ))}
          </section>
        </div>
      </PageTransition>
    );
  }

  if (!currentPrompt) return null;

  const progressFraction = (stepIndex + 1) / Math.max(1, totalPromptSteps);

  return (
    <PageTransition key={validStep} directional>
      <SeoHead
        title={`Mock Exam · ${validStep.toUpperCase()}`}
        description="Live IELTS Speaking mock test session step."
        path={`/speaking/mock-test/${sessionId}/${validStep}`}
        noindex
      />
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#6B7280]">
            <span>
              {currentPrompt.partLabel} · {currentPrompt.topicLabel}
            </span>
            <span className="tabular-nums text-[#101828]">
              Step {stepIndex + 1} of {totalPromptSteps}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
            <div
              className="h-full origin-left rounded-full bg-[#FFD400] transition-transform duration-300"
              style={{ transform: `scaleX(${progressFraction})` }}
            />
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 card-shadow sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B7280]">
              Examiner Mode · Model answer hidden until summary
            </span>
            <button
              type="button"
              onClick={() => tts.speak(currentPrompt.text)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#FAFAFA] px-3.5 text-xs font-bold text-[#101828]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Listen</span>
            </button>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold leading-snug tracking-tight text-[#101828]">
            {currentPrompt.text}
          </h1>

          {currentPrompt.bullets && (
            <ul className="mt-4 space-y-2 rounded-2xl bg-[#FAFAFA] p-4 text-sm font-semibold text-[#101828]">
              {currentPrompt.bullets.map((b) => (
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

          {currentPrompt.closing && (
            <p className="mt-3 text-sm font-bold text-[#344054]">{currentPrompt.closing}</p>
          )}

          {validStep === 'part2' && subStep === 'think' && (
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-[#FAFAFA] px-4 py-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280]">
                1-Min Prep Countdown
              </span>
              <div className="flex items-center gap-3">
                <span className="text-lg font-extrabold tabular-nums text-[#101828]">
                  {formatTimer(prepTimer.secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={prepTimer.running ? prepTimer.pause : prepTimer.start}
                  className="min-h-[36px] rounded-full bg-white px-3 text-xs font-extrabold text-[#101828]"
                >
                  {prepTimer.running ? 'Pause' : 'Start Prep'}
                </button>
              </div>
            </div>
          )}

          {subStep === 'think' ? (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleBeginSpeak}
                className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full bg-[#FFD400] px-6 text-sm font-extrabold text-[#101828]"
              >
                <Mic className="h-4 w-4" />
                <span>Start speaking</span>
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-4 rounded-2xl bg-[#FAFAFA] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={recorder.recording ? recorder.stop : recorder.start}
                    disabled={!recorder.supported}
                    className={cn(
                      'inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-xs font-extrabold',
                      recorder.recording
                        ? 'bg-[#D92D20] text-white'
                        : 'bg-[#101828] text-white',
                    )}
                  >
                    {recorder.recording ? (
                      <>
                        <Square className="h-3.5 w-3.5 fill-current" />
                        <span>Stop · {formatTimer(recorder.elapsed)}</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-3.5 w-3.5 text-[#FFD400]" />
                        <span>Record</span>
                      </>
                    )}
                  </button>
                  <WaveformBar active={recorder.recording} />
                </div>

                {validStep === 'part2' && (
                  <span className="text-xs font-extrabold tabular-nums text-[#101828]">
                    2m Goal · {formatTimer(speakTimer.secondsLeft)}
                  </span>
                )}
              </div>

              <textarea
                rows={3}
                value={recorder.transcript}
                onChange={(e) => recorder.setTranscript(e.target.value)}
                placeholder="Optional quick notes or live speech transcript..."
                className="w-full rounded-2xl bg-white p-3 text-sm text-[#101828] focus:outline-2 focus:outline-[#101828]"
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleStepPrev}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[#101828] card-shadow"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{prevStep ? 'Previous' : 'Mock setup'}</span>
          </button>

          <button
            type="button"
            onClick={handleStepNext}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#FFD400] px-6 text-sm font-extrabold text-[#101828]"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {nextStep === 'summary' ? 'Finish & Review Models' : 'Next Examiner Question'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </PageTransition>
  );
}
