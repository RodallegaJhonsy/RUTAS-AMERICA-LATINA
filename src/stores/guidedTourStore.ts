import { create } from 'zustand';
import toursData from '@/content/guided-tours.json';

export type GuidedTourDestination = 'mexico' | 'peru';

export interface GuidedTourStop {
  id: string;
  path: string;
  label: string;
  subtitle: string;
  narration: string;
  durationSeconds: number;
}

export interface GuidedTourConfig {
  title: string;
  defaultDurationSeconds: number;
  stops: GuidedTourStop[];
}

export const GUIDED_TOURS: Record<GuidedTourDestination, GuidedTourConfig> =
  toursData as Record<GuidedTourDestination, GuidedTourConfig>;

export interface GuidedTourState {
  active: boolean;
  destinationId: GuidedTourDestination | null;
  stepIndex: number;
  paused: boolean;
  narrationEnabled: boolean;
  subtitlesEnabled: boolean;
  projectionMode: boolean;

  startTour: (destinationId: GuidedTourDestination, projectionMode?: boolean) => GuidedTourStop;
  pause: () => void;
  resume: () => void;
  togglePaused: () => void;
  nextStep: () => GuidedTourStop | null;
  prevStep: () => GuidedTourStop | null;
  restart: () => GuidedTourStop | null;
  exitTour: () => void;
  toggleNarration: () => void;
  toggleSubtitles: () => void;
  toggleProjectionMode: () => void;
}

export const useGuidedTourStore = create<GuidedTourState>((set, get) => ({
  active: false,
  destinationId: null,
  stepIndex: 0,
  paused: false,
  narrationEnabled: true,
  subtitlesEnabled: true,
  projectionMode: false,

  startTour: (destinationId, projectionMode = false) => {
    const firstStop = GUIDED_TOURS[destinationId].stops[0]!;
    set({
      active: true,
      destinationId,
      stepIndex: 0,
      paused: false,
      projectionMode,
    });
    return firstStop;
  },

  pause: () => set({ paused: true }),
  resume: () => set({ paused: false }),
  togglePaused: () => set((s) => ({ paused: !s.paused })),

  nextStep: () => {
    const { destinationId, stepIndex } = get();
    if (!destinationId) return null;
    const stops = GUIDED_TOURS[destinationId].stops;
    const nextIdx = stepIndex + 1;
    if (nextIdx >= stops.length) {
      set({ active: false, paused: false, projectionMode: false });
      return null;
    }
    set({ stepIndex: nextIdx });
    return stops[nextIdx] ?? null;
  },

  prevStep: () => {
    const { destinationId, stepIndex } = get();
    if (!destinationId) return null;
    const stops = GUIDED_TOURS[destinationId].stops;
    const prevIdx = Math.max(0, stepIndex - 1);
    set({ stepIndex: prevIdx });
    return stops[prevIdx] ?? null;
  },

  restart: () => {
    const { destinationId } = get();
    if (!destinationId) return null;
    const firstStop = GUIDED_TOURS[destinationId].stops[0] ?? null;
    set({ stepIndex: 0, paused: false });
    return firstStop;
  },

  exitTour: () =>
    set({
      active: false,
      paused: false,
      projectionMode: false,
    }),

  toggleNarration: () => set((s) => ({ narrationEnabled: !s.narrationEnabled })),
  toggleSubtitles: () => set((s) => ({ subtitlesEnabled: !s.subtitlesEnabled })),
  toggleProjectionMode: () =>
    set((s) => ({ projectionMode: !s.projectionMode })),
}));
