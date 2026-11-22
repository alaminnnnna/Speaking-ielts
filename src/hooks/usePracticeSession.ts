import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PracticeStep, QuestionPromptModel } from '../lib/types';
import type { QuestionNavContext } from '../lib/selectors';
import { getAllVocabPairs } from '../lib/selectors';
import {
  analyzeTranscript,
  applyCustomBlanks,
  computeSpeechSimilarity,
} from '../lib/utils';
import { requestPersistentStorage } from '../lib/storage';
import { useProgress } from '../store/useProgress';
import { useTTS } from './useTTS';
import { useRecorder } from './useRecorder';
import { useTimer } from './useTimer';
import { useDirectionNavigate } from './useDirectionNavigate';
import { useHaptics } from './useHaptics';

export function usePracticeSession(
  prompt: QuestionPromptModel,
  navContext: QuestionNavContext,
) {
  const directionNavigate = useDirectionNavigate();
  const tts = useTTS();
  const recorder = useRecorder(prompt.id);
  const { trigger } = useHaptics();

  const storedStep = useProgress((s) => s.questionSteps[prompt.id]);
  const setQuestionStep = useProgress((s) => s.setQuestionStep);
  const practised = useProgress((s) => s.practised);
  const favourites = useProgress((s) => s.favourites);
  const customBlanks = useProgress((s) => s.customBlanks);
  const notes = useProgress((s) => s.notes);
  const setNote = useProgress((s) => s.setNote);
  const togglePractised = useProgress((s) => s.togglePractised);
  const markPractised = useProgress((s) => s.markPractised);
  const toggleFavourite = useProgress((s) => s.toggleFavourite);
  const recordTopicVisit = useProgress((s) => s.recordTopicVisit);
  const setLastContinue = useProgress((s) => s.setLastContinue);

  const step: PracticeStep = storedStep ?? 'think';
  const [bandView, setBandView] = useState<'band8' | 'band6'>('band8');
  const [showCelebration, setShowCelebration] = useState(false);

  const prepInitial = prompt.part === 'part-2' ? 60 : 30;
  const speakInitial = prompt.part === 'part-2' ? 120 : 45;
  const prepTimer = useTimer(prepInitial);
  const speakTimer = useTimer(speakInitial);

  const isPractised = practised.includes(prompt.id);
  const isFav = favourites.includes(prompt.id);
  const noteText = notes[prompt.id] ?? '';

  const hasReadyModel = prompt.status === 'ready' && Boolean(prompt.band8 && prompt.band8.trim());

  const rawAnswer = bandView === 'band8' ? prompt.band8 ?? '' : prompt.band6 ?? '';
  const personalizedAnswer = useMemo(
    () => applyCustomBlanks(rawAnswer, customBlanks),
    [rawAnswer, customBlanks],
  );

  const vocabPairs = useMemo(() => getAllVocabPairs(), []);
  const analysis = useMemo(
    () => analyzeTranscript(recorder.transcript, recorder.elapsed, vocabPairs),
    [recorder.transcript, recorder.elapsed, vocabPairs],
  );
  const similarity = useMemo(
    () => computeSpeechSimilarity(recorder.transcript, prompt.band8 ?? ''),
    [recorder.transcript, prompt.band8],
  );

  useEffect(() => {
    const topicKey = `${prompt.part}:${prompt.topicSlug}`;
    const currentRoute = `${prompt.topicRoute}/${encodeURIComponent(prompt.id)}`;
    recordTopicVisit(topicKey, prompt.id);
    setLastContinue({
      route: currentRoute,
      title: prompt.promptText,
      subtitle: `${prompt.partLabel} · ${prompt.topicTitle} (${navContext.index + 1} of ${navContext.total})`,
      part:
        prompt.part === 'part-1'
          ? 'Part 1'
          : prompt.part === 'part-2'
            ? 'Part 2'
            : 'Part 3',
    });
    setShowCelebration(false);
  }, [
    prompt.id,
    prompt.part,
    prompt.partLabel,
    prompt.topicSlug,
    prompt.topicTitle,
    prompt.topicRoute,
    prompt.promptText,
    navContext.index,
    navContext.total,
    recordTopicVisit,
    setLastContinue,
  ]);

  useEffect(() => {
    tts.stop();
    prepTimer.reset(prepInitial);
    speakTimer.reset(speakInitial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prompt.id]);

  const goToStep = useCallback(
    (nextStep: PracticeStep) => {
      tts.stop();
      if (nextStep === 'speak') {
        prepTimer.pause();
        if (prompt.part === 'part-2') {
          speakTimer.reset(120);
          speakTimer.start();
        }
        trigger('select');
      } else if (nextStep === 'learn') {
        prepTimer.pause();
        speakTimer.pause();
        if (recorder.recording) {
          void recorder.stop();
        }
        markPractised(prompt.id);
        void requestPersistentStorage();
        trigger('success');
      } else {
        trigger('select');
      }
      setQuestionStep(prompt.id, nextStep);
    },
    [tts, prepTimer, speakTimer, prompt.part, prompt.id, recorder, markPractised, setQuestionStep, trigger],
  );

  const handleStartSpeaking = useCallback(async () => {
    trigger('recordStart');
    goToStep('speak');
    if (recorder.supported && !recorder.recording) {
      await recorder.start();
    }
  }, [goToStep, recorder, trigger]);

  const handleFinishSpeaking = useCallback(async () => {
    trigger('recordStop');
    if (recorder.recording) {
      await recorder.stop();
    }
    goToStep('learn');
  }, [recorder, goToStep, trigger]);

  const goPrev = useCallback(() => {
    tts.stop();
    trigger('swipeCommit');
    directionNavigate(navContext.prevTo, -1, 'sibling');
  }, [tts, directionNavigate, navContext.prevTo, trigger]);

  const goNext = useCallback(() => {
    tts.stop();
    if (navContext.isLastInTopic && !showCelebration) {
      markPractised(prompt.id);
      void requestPersistentStorage();
      trigger('success');
      setShowCelebration(true);
      return;
    }
    trigger('swipeCommit');
    if (navContext.nextTo) {
      directionNavigate(navContext.nextTo, 1, 'sibling');
    }
  }, [tts, navContext.isLastInTopic, navContext.nextTo, showCelebration, markPractised, prompt.id, directionNavigate, trigger]);

  const goNextTopic = useCallback(() => {
    tts.stop();
    trigger('success');
    if (navContext.nextTopicTo) {
      directionNavigate(navContext.nextTopicTo, 1, 'quick');
    } else {
      directionNavigate(navContext.topicRoute, -1, 'quick');
    }
  }, [tts, navContext.nextTopicTo, navContext.topicRoute, directionNavigate, trigger]);

  const exitToTopic = useCallback(() => {
    tts.stop();
    trigger('tap');
    directionNavigate(navContext.topicRoute, -1, 'quick');
  }, [tts, directionNavigate, navContext.topicRoute, trigger]);

  return {
    step,
    goToStep,
    bandView,
    setBandView,
    hasReadyModel,
    personalizedAnswer,
    rawAnswer,
    isPractised,
    isFav,
    togglePractised: () => {
      trigger('select');
      togglePractised(prompt.id);
    },
    toggleFavourite: () => {
      trigger('select');
      toggleFavourite(prompt.id);
    },
    noteText,
    setNoteText: (val: string) => setNote(prompt.id, val),
    tts,
    recorder,
    prepTimer,
    speakTimer,
    analysis,
    similarity,
    showCelebration,
    setShowCelebration,
    handleStartSpeaking,
    handleFinishSpeaking,
    goPrev,
    goNext,
    goNextTopic,
    exitToTopic,
  };
}
