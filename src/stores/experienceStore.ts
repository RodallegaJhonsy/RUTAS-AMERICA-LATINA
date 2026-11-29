import { create } from 'zustand';

export type GraphicsQuality = 'bajo' | 'medio' | 'alto';

export interface ExperiencePreferencesState {
  reducedMotion: boolean;
  muted: boolean;
  volume: number;
  quality: GraphicsQuality;
  introSkipped: boolean;
  visitedRooms: string[];
  setReducedMotion: (value: boolean) => void;
  toggleReducedMotion: () => void;
  setMuted: (value: boolean) => void;
  toggleMuted: () => void;
  setVolume: (value: number) => void;
  setQuality: (quality: GraphicsQuality) => void;
  setIntroSkipped: (value: boolean) => void;
  markRoomVisited: (roomId: string) => void;
  hydrateFromEnvironment: () => void;
}

const STORAGE_KEY = 'rutas_latam_prefs_v1';

interface PersistedPrefs {
  reducedMotion?: boolean;
  muted?: boolean;
  volume?: number;
  quality?: GraphicsQuality;
  introSkipped?: boolean;
}

function savePrefs(prefs: PersistedPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Almacenamiento local no disponible en modo privado estricto
  }
}

function applyReducedMotionAttr(enabled: boolean): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.reducedMotion = enabled ? 'true' : 'false';
}

export const useExperienceStore = create<ExperiencePreferencesState>(
  (set, get) => ({
    reducedMotion: false,
    muted: true,
    volume: 0.7,
    quality: 'medio',
    introSkipped: false,
    visitedRooms: ['terminal'],

    setReducedMotion: (value) => {
      applyReducedMotionAttr(value);
      set({ reducedMotion: value });
      const s = get();
      savePrefs({
        reducedMotion: value,
        muted: s.muted,
        volume: s.volume,
        quality: s.quality,
        introSkipped: s.introSkipped,
      });
    },

    toggleReducedMotion: () => {
      get().setReducedMotion(!get().reducedMotion);
    },

    setMuted: (value) => {
      set({ muted: value });
      const s = get();
      savePrefs({
        reducedMotion: s.reducedMotion,
        muted: value,
        volume: s.volume,
        quality: s.quality,
        introSkipped: s.introSkipped,
      });
    },

    toggleMuted: () => {
      get().setMuted(!get().muted);
    },

    setVolume: (value) => {
      const clamped = Math.max(0, Math.min(1, value));
      set({ volume: clamped, muted: clamped === 0 ? true : get().muted });
      const s = get();
      savePrefs({
        reducedMotion: s.reducedMotion,
        muted: s.muted,
        volume: clamped,
        quality: s.quality,
        introSkipped: s.introSkipped,
      });
    },

    setQuality: (quality) => {
      set({ quality });
      const s = get();
      savePrefs({
        reducedMotion: s.reducedMotion,
        muted: s.muted,
        volume: s.volume,
        quality,
        introSkipped: s.introSkipped,
      });
    },

    setIntroSkipped: (value) => {
      set({ introSkipped: value });
      const s = get();
      savePrefs({
        reducedMotion: s.reducedMotion,
        muted: s.muted,
        volume: s.volume,
        quality: s.quality,
        introSkipped: value,
      });
    },

    markRoomVisited: (roomId) => {
      const current = get().visitedRooms;
      if (!current.includes(roomId)) {
        set({ visitedRooms: [...current, roomId] });
      }
    },

    hydrateFromEnvironment: () => {
      if (typeof window === 'undefined') return;
      const osReduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let parsed: PersistedPrefs = {};
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          parsed = JSON.parse(raw) as PersistedPrefs;
        }
      } catch {
        parsed = {};
      }

      const reducedMotion = parsed.reducedMotion ?? osReduced;
      applyReducedMotionAttr(reducedMotion);
      set({
        reducedMotion,
        muted: parsed.muted ?? true,
        volume: typeof parsed.volume === 'number' ? parsed.volume : 0.7,
        quality: parsed.quality ?? 'medio',
        introSkipped: parsed.introSkipped ?? false,
      });
    },
  }),
);
