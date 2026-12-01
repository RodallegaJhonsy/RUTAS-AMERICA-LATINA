import { useEffect, useRef, useState, type ReactElement } from 'react';
import {
  Captions,
  ChevronLeft,
  ChevronRight,
  Database,
  Flag,
  Headphones,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { audioService } from '@/experience/audioService';
import { useExperienceStore } from '@/stores/experienceStore';
import { GUIDED_TOURS, useGuidedTourStore } from '@/stores/guidedTourStore';

export interface GuidedTourControllerProps {
  onNavigate: (path: string) => void;
  /** Pausa el avance automático si el visitante está interactuando con un mapa, 3D o formulario */
  suspendAutoAdvance?: boolean;
}

export function GuidedTourController({
  onNavigate,
  suspendAutoAdvance = false,
}: GuidedTourControllerProps): ReactElement | null {
  const active = useGuidedTourStore((s) => s.active);
  const destinationId = useGuidedTourStore((s) => s.destinationId);
  const stepIndex = useGuidedTourStore((s) => s.stepIndex);
  const paused = useGuidedTourStore((s) => s.paused);
  const narrationEnabled = useGuidedTourStore((s) => s.narrationEnabled);
  const subtitlesEnabled = useGuidedTourStore((s) => s.subtitlesEnabled);
  const projectionMode = useGuidedTourStore((s) => s.projectionMode);

  const togglePaused = useGuidedTourStore((s) => s.togglePaused);
  const nextStep = useGuidedTourStore((s) => s.nextStep);
  const prevStep = useGuidedTourStore((s) => s.prevStep);
  const restart = useGuidedTourStore((s) => s.restart);
  const exitTour = useGuidedTourStore((s) => s.exitTour);
  const toggleNarration = useGuidedTourStore((s) => s.toggleNarration);
  const toggleSubtitles = useGuidedTourStore((s) => s.toggleSubtitles);
  const toggleProjectionMode = useGuidedTourStore((s) => s.toggleProjectionMode);

  const muted = useExperienceStore((s) => s.muted);
  const toggleMuted = useExperienceStore((s) => s.toggleMuted);

  const [controlsMinimized, setControlsMinimized] = useState(false);
  const timerRef = useRef<number | null>(null);

  const tour = destinationId ? GUIDED_TOURS[destinationId] : null;
  const currentStop = tour ? tour.stops[stepIndex] ?? null : null;

  // Sincronizar pantalla completa al activar/desactivar Modo de Proyección
  useEffect(() => {
    if (!active) return;
    if (projectionMode) {
      if (typeof document !== 'undefined' && !document.fullscreenElement) {
        void document.documentElement.requestFullscreen?.().catch(() => {});
      }
    } else if (typeof document !== 'undefined' && document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {});
    }
  }, [active, projectionMode]);

  // Narración automática de cada parada si está habilitada y sin silencio
  useEffect(() => {
    if (!active || !currentStop) return;
    if (narrationEnabled && !muted && !paused) {
      audioService.speak(currentStop.narration);
    } else {
      audioService.stopNarration();
    }
    return () => {
      audioService.stopNarration();
    };
  }, [active, currentStop, narrationEnabled, muted, paused]);

  // Avance automático respetuoso (no interrumpe narración activa ni formularios/panorámicas)
  useEffect(() => {
    if (!active || !currentStop || paused || suspendAutoAdvance) return;

    const scheduleAdvance = () => {
      timerRef.current = window.setTimeout(() => {
        if (audioService.isSpeaking()) {
          // Esperar un poco más si la narración todavía está hablando
          scheduleAdvance();
          return;
        }
        const next = nextStep();
        if (next) {
          onNavigate(next.path);
        }
      }, currentStop.durationSeconds * 1000);
    };

    scheduleAdvance();

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [active, currentStop, paused, suspendAutoAdvance, nextStep, onNavigate]);

  if (!active || !tour || !currentStop) return null;

  const totalStops = tour.stops.length;

  const handlePrev = () => {
    const prev = prevStep();
    if (prev) onNavigate(prev.path);
  };

  const handleNext = () => {
    const next = nextStep();
    if (next) onNavigate(next.path);
  };

  const handleRestart = () => {
    const first = restart();
    if (first) onNavigate(first.path);
  };

  const handleExit = () => {
    audioService.stopNarration();
    exitTour();
  };

  return (
    <div
      data-testid="guided-tour-controller"
      data-projection-mode={projectionMode ? 'true' : 'false'}
      role="region"
      aria-label="Controles de visita guiada y modo de proyección"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex flex-col items-center gap-2.5 px-4"
    >
      {/* Subtítulos accesibles de la parada actual */}
      {subtitlesEnabled && (
        <div
          aria-live="polite"
          className="pointer-events-auto max-w-2xl rounded-xl border border-white/15 bg-[#050E17]/88 px-4 py-2.5 text-center shadow-2xl backdrop-blur-md"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-400">
            {tour.title} · Parada {stepIndex + 1} de {totalStops} — {currentStop.label}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-100 sm:text-sm">
            {currentStop.narration}
          </p>
        </div>
      )}

      {/* Barra discreta de controles (minimizables en modo proyección) */}
      {controlsMinimized ? (
        <button
          type="button"
          onClick={() => setControlsMinimized(false)}
          className="pointer-events-auto rounded-full border border-emerald-400/45 bg-[#050E17]/85 px-4 py-1.5 text-[11px] font-medium text-emerald-300 backdrop-blur-md hover:bg-[#059669] hover:text-white cursor-pointer"
        >
          Mostrar controles de proyección ({stepIndex + 1}/{totalStops})
        </button>
      ) : (
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/20 bg-[#050E17]/90 px-3 py-1.5 text-xs text-white shadow-2xl backdrop-blur-md">
          <button
            type="button"
            onClick={handlePrev}
            disabled={stepIndex === 0}
            aria-label="Estación anterior"
            title="Anterior"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-200 hover:bg-white/10 disabled:opacity-35 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={togglePaused}
            aria-label={paused ? 'Continuar visita guiada' : 'Pausar visita guiada'}
            title={paused ? 'Continuar' : 'Pausar'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#059669] text-white hover:bg-[#047857] cursor-pointer"
          >
            {paused ? (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Siguiente estación"
            title="Siguiente"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-200 hover:bg-white/10 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleRestart}
            aria-label="Reiniciar visita guiada"
            title="Reiniciar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <span className="mx-1 h-4 w-px bg-white/15" aria-hidden="true" />

          <button
            type="button"
            onClick={toggleNarration}
            aria-pressed={narrationEnabled}
            aria-label="Activar o desactivar narraciones"
            title="Narración"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full cursor-pointer ${
              narrationEnabled
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={toggleSubtitles}
            aria-pressed={subtitlesEnabled}
            aria-label="Activar o desactivar subtítulos"
            title="Subtítulos"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full cursor-pointer ${
              subtitlesEnabled
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Captions className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={toggleMuted}
            aria-label={muted ? 'Activar volumen' : 'Silenciar volumen'}
            title={muted ? 'Activar sonido' : 'Silenciar'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleProjectionMode}
            aria-pressed={projectionMode}
            aria-label="Modo de proyección en pantalla completa"
            title="Modo proyección"
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
              projectionMode
                ? 'bg-emerald-500/25 text-emerald-300'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            {projectionMode ? (
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Proyección</span>
          </button>

          {projectionMode && (
            <button
              type="button"
              onClick={() => setControlsMinimized(true)}
              className="rounded-full px-2 py-1 text-[10px] text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              Ocultar
            </button>
          )}

          <span className="mx-1 hidden h-4 w-px bg-white/15 sm:inline-block" aria-hidden="true" />

          <button
            type="button"
            onClick={() => {
              exitTour();
              onNavigate('/sala/centro-sit');
            }}
            title="Ir al Centro SIT"
            className="hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10 cursor-pointer"
          >
            <Database className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            SIT
          </button>

          <button
            type="button"
            onClick={() => {
              exitTour();
              onNavigate('/sala/pasaporte');
            }}
            title="Ir a Sala de Cierre"
            className="hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10 cursor-pointer"
          >
            <Flag className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            Cierre
          </button>

          <button
            type="button"
            onClick={handleExit}
            aria-label="Salir del modo guiado"
            title="Salir del modo guiado"
            className="inline-flex items-center gap-1 rounded-full border border-red-400/40 bg-red-950/50 px-2.5 py-1 text-[11px] font-medium text-red-200 hover:bg-red-600 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Salir</span>
          </button>
        </div>
      )}
    </div>
  );
}
