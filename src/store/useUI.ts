import { create } from 'zustand';

export type TransitionKind = 'curtain' | 'sibling' | 'quick' | 'flip';

interface UIState {
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  toggleCommand: () => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (open: boolean) => void;
  toggleShortcuts: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  navDirection: 1 | -1;
  setNavDirection: (dir: 1 | -1) => void;
  transitionKind: TransitionKind;
  setTransitionKind: (kind: TransitionKind) => void;
  isRecording: boolean;
  setIsRecording: (rec: boolean) => void;
}

export const useUI = create<UIState>((set) => ({
  commandOpen: false,
  setCommandOpen: (open) => set({ commandOpen: open }),
  toggleCommand: () => set((s) => ({ commandOpen: !s.commandOpen })),
  shortcutsOpen: false,
  setShortcutsOpen: (open) => set({ shortcutsOpen: open }),
  toggleShortcuts: () => set((s) => ({ shortcutsOpen: !s.shortcutsOpen })),
  mobileMenuOpen: false,
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  navDirection: 1,
  setNavDirection: (dir) => set({ navDirection: dir }),
  transitionKind: 'curtain',
  setTransitionKind: (transitionKind) => set({ transitionKind }),
  isRecording: false,
  setIsRecording: (isRecording) => set({ isRecording }),
}));
