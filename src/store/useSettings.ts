import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type { HapticStrength } from '../lib/haptics';

export type PerfTier = 'full' | 'balanced' | 'lite';
export type PerfMode = 'auto' | PerfTier;

const SETTINGS_KEY = 'alaminnna-ielts-settings-v1';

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
      // Ignore quota errors
    }
  },
  removeItem: (name: string): void => {
    try {
      if (typeof window === 'undefined') return;
      window.localStorage.removeItem(name);
    } catch {
      // Ignore
    }
  },
};

export interface SettingsStoreState {
  hapticsEnabled: boolean;
  hapticsStrength: HapticStrength;
  soundTicksEnabled: boolean;
  reduceMotionOverride: 'system' | 'reduce';
  perfMode: PerfMode;
  autoPerfTier: PerfTier | null;
  installPromptDismissed: boolean;
  offlineReadyAt: number | null;

  setHapticsEnabled: (enabled: boolean) => void;
  setHapticsStrength: (strength: HapticStrength) => void;
  setSoundTicksEnabled: (enabled: boolean) => void;
  setReduceMotionOverride: (mode: 'system' | 'reduce') => void;
  setPerfMode: (mode: PerfMode) => void;
  setAutoPerfTier: (tier: PerfTier) => void;
  dismissInstallPrompt: () => void;
  setOfflineReadyAt: (timestamp: number | null) => void;
}

export const useSettings = create<SettingsStoreState>()(
  persist(
    (set) => ({
      hapticsEnabled: true,
      hapticsStrength: 'light',
      soundTicksEnabled: false,
      reduceMotionOverride: 'system',
      perfMode: 'auto',
      autoPerfTier: null,
      installPromptDismissed: false,
      offlineReadyAt: null,

      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
      setHapticsStrength: (hapticsStrength) => set({ hapticsStrength }),
      setSoundTicksEnabled: (soundTicksEnabled) => set({ soundTicksEnabled }),
      setReduceMotionOverride: (reduceMotionOverride) => set({ reduceMotionOverride }),
      setPerfMode: (perfMode) => set({ perfMode }),
      setAutoPerfTier: (autoPerfTier) => set({ autoPerfTier }),
      dismissInstallPrompt: () => set({ installPromptDismissed: true }),
      setOfflineReadyAt: (offlineReadyAt) => set({ offlineReadyAt }),
    }),
    {
      name: SETTINGS_KEY,
      storage: createJSONStorage(() => safeStorage),
    },
  ),
);
