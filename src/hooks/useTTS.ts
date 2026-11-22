import { useCallback, useEffect, useState } from 'react';
import {
  hasOfflineEnglishVoice,
  isSpeechSynthesisSupported,
  speakText,
  splitIntoShadowChunks,
  stopSpeaking,
  type SpeechSpeed,
} from '../lib/speech';
import { useOnlineStatus } from './useOnlineStatus';

export function useTTS() {
  const [speaking, setSpeaking] = useState(false);
  const [speed, setSpeed] = useState<SpeechSpeed>(1);
  const [charIndex, setCharIndex] = useState<number>(-1);
  const [shadowIndex, setShadowIndex] = useState<number>(-1);
  const [offlineVoiceReady, setOfflineVoiceReady] = useState(() => hasOfflineEnglishVoice());
  const isOnline = useOnlineStatus();
  const supported = isSpeechSynthesisSupported();

  useEffect(() => {
    if (!supported) return;
    const syncVoices = () => setOfflineVoiceReady(hasOfflineEnglishVoice());
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, [supported]);

  const offlineUnavailable = !isOnline && (!supported || !offlineVoiceReady);

  const stop = useCallback(() => {
    stopSpeaking();
    setSpeaking(false);
    setCharIndex(-1);
    setShadowIndex(-1);
  }, []);

  const speak = useCallback(
    (text: string, overrideSpeed?: SpeechSpeed) => {
      if (!supported || offlineUnavailable) return;
      setShadowIndex(-1);
      setCharIndex(0);
      setSpeaking(true);
      const ok = speakText(text, {
        rate: overrideSpeed ?? speed,
        onWordBoundary: (idx) => setCharIndex(idx),
        onEnd: () => {
          setSpeaking(false);
          setCharIndex(-1);
        },
        onError: () => {
          setSpeaking(false);
          setCharIndex(-1);
        },
      });
      if (!ok) setSpeaking(false);
    },
    [supported, offlineUnavailable, speed],
  );

  const speakShadowChunk = useCallback(
    (fullText: string, index: number) => {
      if (offlineUnavailable) return;
      const chunks = splitIntoShadowChunks(fullText);
      if (!chunks[index]) return;
      setShadowIndex(index);
      setSpeaking(true);
      const ok = speakText(chunks[index], {
        rate: speed,
        onEnd: () => {
          setSpeaking(false);
        },
        onError: () => {
          setSpeaking(false);
        },
      });
      if (!ok) setSpeaking(false);
    },
    [speed, offlineUnavailable],
  );

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  return {
    supported,
    offlineUnavailable,
    speaking,
    speed,
    setSpeed,
    charIndex,
    shadowIndex,
    speak,
    speakShadowChunk,
    stop,
  };
}
