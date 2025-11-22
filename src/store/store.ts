import { create } from 'zustand';

export type ThemeName = 'Cyberpunk' | 'Matrix' | 'Void';

export interface ThemeColors {
  primary: string;
  secondary: string;
  tertiary: string;
  background: string;
}

export const THEMES: Record<ThemeName, ThemeColors> = {
  Cyberpunk: {
    primary: '#00ffcc', // Cyan
    secondary: '#ff00ff', // Pink
    tertiary: '#ffff00', // Yellow
    background: '#000000'
  },
  Matrix: {
    primary: '#00ff00', // Green
    secondary: '#003300', // Dark Green
    tertiary: '#ffffff', // White
    background: '#000000'
  },
  Void: {
    primary: '#ff0000', // Red
    secondary: '#330000', // Dark Red
    tertiary: '#000000', // Black
    background: '#000000'
  }
};

export interface AppState {
  sliders: number[];
  setSlider: (index: number, value: number) => void;
  randomize: () => void;
  presets: Record<string, number[]>;
  loadPreset: (name: string) => void;
  savePreset: (name: string) => void;
  importPresets: (json: string) => void;

  // V2 Features
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
  secretMessage: string;
  setSecretMessage: (msg: string) => void;
  isRecording: boolean;
  setIsRecording: (isRecording: boolean) => void;
}

const DEFAULT_SLIDERS = Array(12).fill(0.5);

export const useStore = create<AppState>((set, get) => ({
  sliders: [...DEFAULT_SLIDERS],
  presets: {
    'Default': [...DEFAULT_SLIDERS],
    'Chaos': Array(12).fill(0).map(() => Math.random()),
    'Calm': Array(12).fill(0.1),
  },

  // V2 Initial State
  theme: 'Cyberpunk',
  secretMessage: '',
  isRecording: false,

  setSlider: (index, value) => set((state) => {
    const newSliders = [...state.sliders];
    newSliders[index] = value;
    return { sliders: newSliders };
  }),
  randomize: () => set({
    sliders: Array(12).fill(0).map(() => Math.random())
  }),
  loadPreset: (name) => {
    const preset = get().presets[name];
    if (preset) set({ sliders: [...preset] });
  },
  savePreset: (name) => set((state) => ({
    presets: { ...state.presets, [name]: [...state.sliders] }
  })),
  importPresets: (json) => {
    try {
      const parsed = JSON.parse(json);
      set((state) => ({ presets: { ...state.presets, ...parsed } }));
    } catch (e) {
      console.error("Failed to parse presets", e);
    }
  },

  // V2 Actions
  setTheme: (theme) => set({ theme }),
  setSecretMessage: (secretMessage) => set({ secretMessage }),
  setIsRecording: (isRecording) => set({ isRecording })
}));
