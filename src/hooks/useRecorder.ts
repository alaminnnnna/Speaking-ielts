import { useCallback, useEffect, useRef, useState } from 'react';
import {
  isMediaRecorderSupported,
  startAudioRecording,
  type RecordingSession,
} from '../lib/recorder';
import { createSpeechRecognition, type SpeechRecognitionLike } from '../lib/speech';
import { getLatestRecordingForQuestion, saveRecordingBlob } from '../lib/storage';
import { setRecordingMotionPaused } from '../lib/motion';
import { useUI } from '../store/useUI';
import { useOnlineStatus } from './useOnlineStatus';

export function useRecorder(questionId?: string) {
  const supported = isMediaRecorderSupported();
  const isOnline = useOnlineStatus();
  const setGlobalRecording = useUI((s) => s.setIsRecording);

  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const sessionRef = useRef<RecordingSession | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const timerRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);
  const audioUrlRef = useRef<string | null>(null);

  const replaceAudioUrl = useCallback((nextUrl: string | null) => {
    if (audioUrlRef.current && audioUrlRef.current !== nextUrl) {
      URL.revokeObjectURL(audioUrlRef.current);
    }
    audioUrlRef.current = nextUrl;
    setAudioUrl(nextUrl);
  }, []);

  // Load any previously saved offline recording for this question
  useEffect(() => {
    let active = true;
    replaceAudioUrl(null);
    setTranscript('');
    setElapsed(0);
    elapsedRef.current = 0;
    setError(null);

    if (questionId) {
      void getLatestRecordingForQuestion(questionId).then((saved) => {
        if (!active || !saved?.blob) return;
        const url = URL.createObjectURL(saved.blob);
        replaceAudioUrl(url);
        setElapsed(saved.durationSec);
        elapsedRef.current = saved.durationSec;
      });
    }

    return () => {
      active = false;
    };
  }, [questionId, replaceAudioUrl]);

  const clearRecording = useCallback(() => {
    replaceAudioUrl(null);
    setTranscript('');
    setElapsed(0);
    elapsedRef.current = 0;
    setError(null);
  }, [replaceAudioUrl]);

  const start = useCallback(async () => {
    setError(null);
    replaceAudioUrl(null);
    setTranscript('');
    setElapsed(0);
    elapsedRef.current = 0;

    try {
      const session = await startAudioRecording();
      sessionRef.current = session;
      setRecording(true);
      setGlobalRecording(true);
      setRecordingMotionPaused(true);

      const rec = createSpeechRecognition();
      if (rec) {
        let finalStr = '';
        rec.onresult = (ev) => {
          let interim = '';
          for (let i = 0; i < ev.results.length; i++) {
            const res = ev.results[i];
            if (res.isFinal) {
              finalStr += `${res[0].transcript} `;
            } else {
              interim += res[0].transcript;
            }
          }
          setTranscript(`${finalStr}${interim}`.trim());
        };
        rec.onerror = () => {
          // Audio recording keeps working cleanly
        };
        try {
          rec.start();
          recognitionRef.current = rec;
        } catch {
          recognitionRef.current = null;
        }
      }

      timerRef.current = window.setInterval(() => {
        elapsedRef.current += 1;
        setElapsed(elapsedRef.current);
      }, 1000);
    } catch {
      setError('Microphone access denied or unavailable in this browser. You can still use live notes below.');
      setRecording(false);
      setGlobalRecording(false);
      setRecordingMotionPaused(false);
    }
  }, [replaceAudioUrl, setGlobalRecording]);

  const stop = useCallback(async () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
    if (sessionRef.current) {
      const blob = await sessionRef.current.stop();
      sessionRef.current = null;
      if (blob) {
        const url = URL.createObjectURL(blob);
        replaceAudioUrl(url);
        if (questionId) {
          void saveRecordingBlob(questionId, blob, elapsedRef.current);
        }
      }
    }
    setRecording(false);
    setGlobalRecording(false);
    setRecordingMotionPaused(false);
  }, [questionId, replaceAudioUrl, setGlobalRecording]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      setGlobalRecording(false);
      setRecordingMotionPaused(false);
    };
  }, [setGlobalRecording]);

  return {
    supported,
    isOnline,
    recording,
    elapsed,
    audioUrl,
    transcript,
    setTranscript,
    error,
    start,
    stop,
    clearRecording,
  };
}
