import { create } from 'zustand';
import { UserMode } from '../types';

interface AppState {
  mode: UserMode;
  userLocation: { latitude: number; longitude: number } | null;
  setMode: (mode: UserMode) => void;
  setUserLocation: (location: { latitude: number; longitude: number } | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  mode: UserMode.C2C,
  userLocation: null,
  setMode: (mode) => set({ mode }),
  setUserLocation: (userLocation) => set({ userLocation }),
}));
