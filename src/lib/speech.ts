export type SpeechSpeed = 0.85 | 1 | 1.15;

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function hasOfflineEnglishVoice(): boolean {
  if (!isSpeechSynthesisSupported()) return false;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return false;
    return voices.some(
      (v) => v.localService === true && v.lang.toLowerCase().startsWith('en'),
    );
  } catch {
    return false;
  }
}

export function pickPreferredEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
  const pool = isOffline ? voices.filter((v) => v.localService) : voices;
  const searchList = pool.length ? pool : voices;

  const britishNatural = searchList.find(
    (v) => v.lang.toLowerCase().startsWith('en-gb') && /natural|google|daniel|serena|kate|libby/i.test(v.name),
  );
  if (britishNatural) return britishNatural;

  const anyBritish = searchList.find((v) => v.lang.toLowerCase().startsWith('en-gb'));
  if (anyBritish) return anyBritish;

  const anyEnglish = searchList.find((v) => v.lang.toLowerCase().startsWith('en'));
  return anyEnglish ?? searchList[0];
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function splitIntoShadowChunks(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export function speakText(
  text: string,
  options: {
    rate?: SpeechSpeed;
    onWordBoundary?: (charIndex: number) => void;
    onEnd?: () => void;
    onError?: () => void;
  } = {},
): boolean {
  if (!isSpeechSynthesisSupported() || !text.trim()) return false;
  const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
  if (isOffline && !hasOfflineEnglishVoice()) {
    return false;
  }
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickPreferredEnglishVoice();
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang || 'en-GB';
  utterance.rate = options.rate ?? 1;

  utterance.onboundary = (event) => {
    if (event.name === 'word' || typeof event.charIndex === 'number') {
      options.onWordBoundary?.(event.charIndex);
    }
  };
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = () => options.onError?.();

  window.speechSynthesis.speak(utterance);
  return true;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function createSpeechRecognition(): SpeechRecognitionLike | null {
  if (typeof window === 'undefined') return null;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Ctor) return null;
  try {
    const rec = new Ctor();
    rec.lang = 'en-GB';
    rec.continuous = true;
    rec.interimResults = true;
    return rec;
  } catch {
    return null;
  }
}
