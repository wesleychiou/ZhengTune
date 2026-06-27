import { create } from 'zustand';
import { TUNINGS, Tuning, getFrequency } from '@/constants/tunings';

type TunerMode = 'auto' | 'manual';
type HarmonicMode = false | 7 | 9 | 10; // 徽位

interface TunerState {
  // 調式
  currentTuning: Tuning;
  setTuning: (tuning: Tuning) => void;

  // 選弦（manual 模式用）
  selectedString: number; // 0-based, -1 = auto
  setSelectedString: (index: number) => void;

  // 調音模式
  mode: TunerMode;
  setMode: (mode: TunerMode) => void;

  // 泛音模式
  harmonicMode: HarmonicMode;
  setHarmonicMode: (mode: HarmonicMode) => void;

  // A4 基準頻率
  a4Frequency: number;
  setA4Frequency: (freq: number) => void;

  // 震動回饋
  hapticEnabled: boolean;
  setHapticEnabled: (v: boolean) => void;

  // 深色模式
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;

  // 計算目前調式 + A4 的目標頻率陣列
  getTargetFrequencies: () => number[];
  getNoteNames: () => string[];
}

export const useTunerStore = create<TunerState>((set, get) => ({
  currentTuning: TUNINGS[0],
  setTuning: (tuning) => set({ currentTuning: tuning, selectedString: -1 }),

  selectedString: -1,
  setSelectedString: (index) =>
    set({ selectedString: index, mode: index === -1 ? 'auto' : 'manual' }),

  mode: 'auto',
  setMode: (mode) => set({ mode, selectedString: mode === 'auto' ? -1 : get().selectedString }),

  harmonicMode: false,
  setHarmonicMode: (mode) => set({ harmonicMode: mode }),

  a4Frequency: 440,
  setA4Frequency: (freq) => set({ a4Frequency: freq }),

  hapticEnabled: true,
  setHapticEnabled: (v) => set({ hapticEnabled: v }),

  darkMode: false,
  setDarkMode: (v) => set({ darkMode: v }),

  getTargetFrequencies: () => {
    const { currentTuning, a4Frequency } = get();
    return currentTuning.strings.map((s) => getFrequency(s.frequency, a4Frequency));
  },

  getNoteNames: () => {
    const { currentTuning } = get();
    return currentTuning.strings.map((s) => s.noteName);
  },
}));
