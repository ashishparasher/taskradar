import { create } from 'zustand';

interface AuthState {
  user: any | null;
  setUser: (user: any) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  logout: () => set({ user: null }),
}));

interface PinState {
  pins: any[];
  setPins: (pins: any[]) => void;
  mode: 'everyday' | 'contractor';
  setMode: (mode: 'everyday' | 'contractor') => void;
}

export const usePinStore = create<PinState>((set) => ({
  pins: [],
  setPins: (pins) => set({ pins }),
  mode: 'everyday',
  setMode: (mode) => set({ mode }),
}));
