import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { idbGetKV, idbSetKV } from '../lib/storage';
import type {
  CustomBlankValues,
  LastContinueState,
  MockSessionRecord,
  PracticeStep,
  ProgressExportPayload,
} from '../lib/types';

const STORAGE_KEY = 'alaminnna-ielts-studio-v1';

const safeStorage: StateStorage = {
  getItem: (name: string): string | null => {
    try {
      if (typeof window === 'undefined') return null;
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    try {
      if (typeof window === 'undefined') return;
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore quota / privacy mode errors
    }
    void idbSetKV(name, value);
  },
  removeItem: (name: string): void => {
    try {
      if (typeof window === 'undefined') return;
      window.localStorage.removeItem(name);
    } catch {
      // Ignore
    }
    void idbSetKV(name, '');
  },
};

export async function syncProgressFromIndexedDB(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const localVal = window.localStorage.getItem(STORAGE_KEY);
    if (localVal) {
      await idbSetKV(STORAGE_KEY, localVal);
      return;
    }
    const idbVal = await idbGetKV(STORAGE_KEY);
    if (idbVal) {
      window.localStorage.setItem(STORAGE_KEY, idbVal);
      await useProgress.persist.rehydrate();
    }
  } catch {
    // Ignore IDB recovery failures
  }
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayISO(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export interface ProgressStoreState {
  practised: string[];
  favourites: string[];
  vocabLearned: string[];
  vocabWeak: string[];
  vocabAgain: string[];
  vocabScores: Record<string, number>;
  notes: Record<string, string>;
  customBlanks: CustomBlankValues;
  streak: { count: number; lastDate: string | null };
  mockHistory: ProgressExportPayload['mockHistory'];
  questionSteps: Record<string, PracticeStep>;
  lastVisitedByTopic: Record<string, string>;
  lastContinue: LastContinueState | null;
  mockSessions: Record<string, MockSessionRecord>;

  touchStreak: () => void;
  togglePractised: (id: string) => void;
  markPractised: (id: string) => void;
  toggleFavourite: (id: string) => void;
  toggleVocabLearned: (wordId: string) => void;
  markVocabGotIt: (wordId: string) => void;
  markVocabAgain: (wordId: string) => void;
  toggleVocabWeak: (wordId: string) => void;
  recordQuizScore: (topicId: string, percent: number) => void;
  setNote: (itemId: string, text: string) => void;
  setCustomBlank: (token: string, value: string) => void;
  setQuestionStep: (itemId: string, step: PracticeStep) => void;
  recordTopicVisit: (topicKey: string, itemId: string) => void;
  setLastContinue: (entry: Omit<LastContinueState, 'updatedAt'>) => void;
  createMockSession: (sessionId?: string, seed?: number) => MockSessionRecord;
  updateMockSession: (
    sessionId: string,
    patch: Partial<Omit<MockSessionRecord, 'id' | 'seed' | 'createdAt'>>,
  ) => void;
  recordMockSession: (entry: Omit<ProgressExportPayload['mockHistory'][number], 'date'>) => void;
  exportData: () => string;
  importData: (jsonText: string) => { ok: boolean; message: string };
  resetAll: () => void;
}

const INITIAL_PROGRESS = {
  practised: [] as string[],
  favourites: [] as string[],
  vocabLearned: [] as string[],
  vocabWeak: [] as string[],
  vocabAgain: [] as string[],
  vocabScores: {} as Record<string, number>,
  notes: {} as Record<string, string>,
  customBlanks: {} as CustomBlankValues,
  streak: { count: 0, lastDate: null as string | null },
  mockHistory: [] as ProgressExportPayload['mockHistory'],
  questionSteps: {} as Record<string, PracticeStep>,
  lastVisitedByTopic: {} as Record<string, string>,
  lastContinue: null as LastContinueState | null,
  mockSessions: {} as Record<string, MockSessionRecord>,
};

function nextStreakState(prev: { count: number; lastDate: string | null }) {
  const today = todayISO();
  if (prev.lastDate === today) return prev;
  if (prev.lastDate === yesterdayISO()) {
    return { count: Math.max(1, prev.count + 1), lastDate: today };
  }
  return { count: 1, lastDate: today };
}

export const useProgress = create<ProgressStoreState>()(
  persist(
    (set, get) => ({
      ...INITIAL_PROGRESS,

      touchStreak: () =>
        set((state) => ({
          streak: nextStreakState(state.streak),
        })),

      togglePractised: (id: string) =>
        set((state) => {
          const exists = state.practised.includes(id);
          const practised = exists
            ? state.practised.filter((x) => x !== id)
            : [...state.practised, id];
          return {
            practised,
            streak: exists ? state.streak : nextStreakState(state.streak),
          };
        }),

      markPractised: (id: string) =>
        set((state) => {
          if (state.practised.includes(id)) return state;
          return {
            practised: [...state.practised, id],
            streak: nextStreakState(state.streak),
          };
        }),

      toggleFavourite: (id: string) =>
        set((state) => ({
          favourites: state.favourites.includes(id)
            ? state.favourites.filter((x) => x !== id)
            : [...state.favourites, id],
        })),

      toggleVocabLearned: (wordId: string) =>
        set((state) => {
          const exists = state.vocabLearned.includes(wordId);
          return {
            vocabLearned: exists
              ? state.vocabLearned.filter((x) => x !== wordId)
              : [...state.vocabLearned, wordId],
            vocabAgain: state.vocabAgain.filter((x) => x !== wordId),
            streak: exists ? state.streak : nextStreakState(state.streak),
          };
        }),

      markVocabGotIt: (wordId: string) =>
        set((state) => ({
          vocabLearned: state.vocabLearned.includes(wordId)
            ? state.vocabLearned
            : [...state.vocabLearned, wordId],
          vocabAgain: state.vocabAgain.filter((x) => x !== wordId),
          vocabWeak: state.vocabWeak.filter((x) => x !== wordId),
          streak: nextStreakState(state.streak),
        })),

      markVocabAgain: (wordId: string) =>
        set((state) => ({
          vocabAgain: state.vocabAgain.includes(wordId)
            ? state.vocabAgain
            : [...state.vocabAgain, wordId],
          vocabWeak: state.vocabWeak.includes(wordId)
            ? state.vocabWeak
            : [...state.vocabWeak, wordId],
          vocabLearned: state.vocabLearned.filter((x) => x !== wordId),
        })),

      toggleVocabWeak: (wordId: string) =>
        set((state) => ({
          vocabWeak: state.vocabWeak.includes(wordId)
            ? state.vocabWeak.filter((x) => x !== wordId)
            : [...state.vocabWeak, wordId],
        })),

      recordQuizScore: (topicId: string, percent: number) =>
        set((state) => ({
          vocabScores: {
            ...state.vocabScores,
            [topicId]: Math.max(state.vocabScores[topicId] ?? 0, percent),
          },
          streak: nextStreakState(state.streak),
        })),

      setNote: (itemId: string, text: string) =>
        set((state) => ({
          notes: { ...state.notes, [itemId]: text },
        })),

      setCustomBlank: (token: string, value: string) =>
        set((state) => ({
          customBlanks: { ...state.customBlanks, [token]: value },
        })),

      setQuestionStep: (itemId: string, step: PracticeStep) =>
        set((state) => {
          if (state.questionSteps[itemId] === step) return state;
          return {
            questionSteps: { ...state.questionSteps, [itemId]: step },
          };
        }),

      recordTopicVisit: (topicKey: string, itemId: string) =>
        set((state) => {
          if (state.lastVisitedByTopic[topicKey] === itemId) return state;
          return {
            lastVisitedByTopic: { ...state.lastVisitedByTopic, [topicKey]: itemId },
          };
        }),

      setLastContinue: (entry) =>
        set(() => ({
          lastContinue: { ...entry, updatedAt: Date.now() },
        })),

      createMockSession: (sessionId?: string, seed?: number) => {
        const now = Date.now();
        const id = sessionId || `mock-${now}`;
        const existing = get().mockSessions[id];
        if (existing) return existing;
        const created: MockSessionRecord = {
          id,
          seed: seed ?? now,
          createdAt: now,
          selfRating: 7.5,
          elapsedSec: 0,
          transcripts: {},
        };
        set((state) => ({
          mockSessions: { ...state.mockSessions, [id]: created },
        }));
        return created;
      },

      updateMockSession: (sessionId, patch) =>
        set((state) => {
          const prev = state.mockSessions[sessionId];
          if (!prev) return state;
          return {
            mockSessions: {
              ...state.mockSessions,
              [sessionId]: {
                ...prev,
                ...patch,
                transcripts: patch.transcripts
                  ? { ...prev.transcripts, ...patch.transcripts }
                  : prev.transcripts,
              },
            },
          };
        }),

      recordMockSession: (entry) =>
        set((state) => ({
          mockHistory: [
            { ...entry, date: new Date().toISOString() },
            ...state.mockHistory.slice(0, 19),
          ],
          streak: nextStreakState(state.streak),
        })),

      exportData: () => {
        const s = get();
        const payload: ProgressExportPayload = {
          version: 1,
          exportedAt: new Date().toISOString(),
          practised: s.practised,
          favourites: s.favourites,
          vocabLearned: s.vocabLearned,
          vocabWeak: s.vocabWeak,
          vocabAgain: s.vocabAgain,
          vocabScores: s.vocabScores,
          notes: s.notes,
          customBlanks: s.customBlanks,
          streak: s.streak,
          mockHistory: s.mockHistory,
        };
        return JSON.stringify(payload, null, 2);
      },

      importData: (jsonText: string) => {
        try {
          const parsed = JSON.parse(jsonText) as Partial<ProgressExportPayload>;
          if (!parsed || typeof parsed !== 'object') {
            return { ok: false, message: 'Invalid JSON object.' };
          }
          set({
            practised: Array.isArray(parsed.practised) ? parsed.practised.map(String) : [],
            favourites: Array.isArray(parsed.favourites) ? parsed.favourites.map(String) : [],
            vocabLearned: Array.isArray(parsed.vocabLearned) ? parsed.vocabLearned.map(String) : [],
            vocabWeak: Array.isArray(parsed.vocabWeak) ? parsed.vocabWeak.map(String) : [],
            vocabAgain: Array.isArray(parsed.vocabAgain) ? parsed.vocabAgain.map(String) : [],
            vocabScores:
              parsed.vocabScores && typeof parsed.vocabScores === 'object' ? parsed.vocabScores : {},
            notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
            customBlanks:
              parsed.customBlanks && typeof parsed.customBlanks === 'object'
                ? parsed.customBlanks
                : {},
            streak:
              parsed.streak && typeof parsed.streak.count === 'number'
                ? parsed.streak
                : { count: 0, lastDate: null },
            mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
          });
          return { ok: true, message: 'Progress imported successfully.' };
        } catch {
          return { ok: false, message: 'Could not parse JSON file.' };
        }
      },

      resetAll: () => set({ ...INITIAL_PROGRESS }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => safeStorage),
    },
  ),
);
