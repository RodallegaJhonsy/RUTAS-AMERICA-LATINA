import { create } from 'zustand';
import { audioService } from '@/experience/audioService';

export type GraphicsQuality = 'bajo' | 'medio' | 'alto';

export interface ExperiencePreferencesState {
  reducedMotion: boolean;
  muted: boolean;
  volume: number;
  quality: GraphicsQuality;
  introSkipped: boolean;
  visitedRooms: string[];
  visitedStations: string[];
  completedStations: string[];
  awardedStamps: string[];
  setReducedMotion: (value: boolean) => void;
  toggleReducedMotion: () => void;
  setMuted: (value: boolean) => void;
  toggleMuted: () => void;
  setVolume: (value: number) => void;
  setQuality: (quality: GraphicsQuality) => void;
  setIntroSkipped: (value: boolean) => void;
  markRoomVisited: (roomId: string) => void;
  markStationVisited: (slug: string) => void;
  markStationCompleted: (slug: string, stampId: string) => void;
  hydrateFromEnvironment: () => void;
}

const STORAGE_KEY = 'rutas_latam_prefs_v2';

interface PersistedPrefs {
  reducedMotion?: boolean;
  muted?: boolean;
  volume?: number;
  quality?: GraphicsQuality;
  introSkipped?: boolean;
  visitedStations?: string[];
  completedStations?: string[];
  awardedStamps?: string[];
}

function savePrefs(state: ExperiencePreferencesState): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedPrefs = {
      reducedMotion: state.reducedMotion,
      muted: state.muted,
      volume: state.volume,
      quality: state.quality,
      introSkipped: state.introSkipped,
      visitedStations: state.visitedStations,
      completedStations: state.completedStations,
      awardedStamps: state.awardedStamps,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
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
    visitedStations: [],
    completedStations: [],
    awardedStamps: [],

    setReducedMotion: (value) => {
      applyReducedMotionAttr(value);
      set({ reducedMotion: value });
      savePrefs(get());
    },

    toggleReducedMotion: () => {
      get().setReducedMotion(!get().reducedMotion);
    },

    setMuted: (value) => {
      set({ muted: value });
      audioService.setMutedAndVolume(value, get().volume);
      savePrefs(get());
    },

    toggleMuted: () => {
      get().setMuted(!get().muted);
    },

    setVolume: (value) => {
      const clamped = Math.max(0, Math.min(1, value));
      const nextMuted = clamped === 0 ? true : get().muted;
      set({ volume: clamped, muted: nextMuted });
      audioService.setMutedAndVolume(nextMuted, clamped);
      savePrefs(get());
    },

    setQuality: (quality) => {
      set({ quality });
      savePrefs(get());
    },

    setIntroSkipped: (value) => {
      set({ introSkipped: value });
      savePrefs(get());
    },

    markRoomVisited: (roomId) => {
      const current = get().visitedRooms;
      if (!current.includes(roomId)) {
        set({ visitedRooms: [...current, roomId] });
      }
    },

    markStationVisited: (slug) => {
      const current = get().visitedStations;
      if (!current.includes(slug)) {
        set({ visitedStations: [...current, slug] });
        savePrefs(get());
      }
    },

    markStationCompleted: (slug, stampId) => {
      const s = get();
      const nextVisited = s.visitedStations.includes(slug)
        ? s.visitedStations
        : [...s.visitedStations, slug];
      const nextCompleted = s.completedStations.includes(slug)
        ? s.completedStations
        : [...s.completedStations, slug];
      const nextStamps = s.awardedStamps.includes(stampId)
        ? s.awardedStamps
        : [...s.awardedStamps, stampId];
      set({
        visitedStations: nextVisited,
        completedStations: nextCompleted,
        awardedStamps: nextStamps,
      });
      savePrefs(get());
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
      const muted = parsed.muted ?? true;
      const volume = typeof parsed.volume === 'number' ? parsed.volume : 0.7;
      applyReducedMotionAttr(reducedMotion);
      audioService.setMutedAndVolume(muted, volume);
      const current = get();
      set({
        reducedMotion,
        muted,
        volume,
        quality: parsed.quality ?? 'medio',
        introSkipped: parsed.introSkipped ?? false,
        visitedStations: Array.from(
          new Set([...(parsed.visitedStations ?? []), ...current.visitedStations]),
        ),
        completedStations: Array.from(
          new Set([
            ...(parsed.completedStations ?? []),
            ...current.completedStations,
          ]),
        ),
        awardedStamps: Array.from(
          new Set([...(parsed.awardedStamps ?? []), ...current.awardedStamps]),
        ),
      });
    },
  }),
);
