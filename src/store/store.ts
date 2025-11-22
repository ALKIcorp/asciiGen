import { create } from 'zustand';

export interface AppState {
  sliders: number[];
  setSlider: (index: number, value: number) => void;
  randomize: () => void;
  presets: Record<string, number[]>;
  loadPreset: (name: string) => void;
  savePreset: (name: string) => void;
  importPresets: (json: string) => void;
}

const DEFAULT_SLIDERS = Array(12).fill(0.5);

export const useStore = create<AppState>((set, get) => ({
  sliders: [...DEFAULT_SLIDERS],
  presets: {
    'Default': [...DEFAULT_SLIDERS],
    'Chaos': Array(12).fill(0).map(() => Math.random()),
    'Calm': Array(12).fill(0.1),
  },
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
  }
}));
