import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
} from 'react';
import {
  ChevronRight,
  Compass,
  MoveHorizontal,
  Pause,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioService } from '@/experience/audioService';
import { useExperienceStore } from '@/stores/experienceStore';

export interface FlightSimulationOverlayProps {
  destinationId: 'mexico' | 'peru';
  reducedMotion: boolean;
  onComplete: () => void;
}

interface FlightStage {
  id: 'boarding' | 'takeoff' | 'cruise' | 'landing';
  label: string;
  headline: string;
  caption: string;
  mediaKind: 'cabin-panorama' | 'video';
  src: string;
  posterSrc: string;
  credit: string;
  maxSeconds: number;
  /** True si el clip exterior no tiene marco propio y se integra dentro de la ventanilla de cabina */
  frameInWindow: boolean;
}

/**
 * Simulación turística de vuelo comercial basada en:
 * 1. Interior panorámico interactivo de cabina Boeing 787 (mouse/táctil, sin WASD).
 * 2. Videos reales en movimiento continuo (Despegue, Vuelo sobre nubes, Descenso y aterrizaje)
 *    sincronizados mediante eventos reales de reproducción (`onTimeUpdate` / `onEnded`)
 *    y carga bajo demanda (nunca descargados en la vista del planeta Tierra).
 */
export function FlightSimulationOverlay({
  destinationId,
  reducedMotion,
  onComplete,
}: FlightSimulationOverlayProps): ReactElement {
  const isPeru = destinationId === 'peru';
  const destinationTitle = isPeru ? 'Perú Ancestral' : 'México Mágico';
  const muted = useExperienceStore((s) => s.muted);
  const toggleMuted = useExperienceStore((s) => s.toggleMuted);

  const stages: FlightStage[] = [
    {
      id: 'boarding',
      label: 'Escena 1 · Embarque en cabina',
      headline: `Bienvenidos a bordo — Vuelo hacia ${destinationTitle}`,
      caption: isPeru
        ? '«Bienvenidos a bordo de Rutas de América Latina. Nuestro próximo destino es Perú. Una experiencia que nos llevará a descubrir la historia ancestral de los Andes».'
        : '«Bienvenidos a bordo de Rutas de América Latina. Nuestro próximo destino es México. Prepárense para descubrir su historia, sus tradiciones y sus paisajes».',
      mediaKind: 'cabin-panorama',
      src: '/media/viaje/cabina-b787.jpg',
      posterSrc: '/media/viaje/cabina-b787.jpg',
      credit: 'Wikimedia Commons (CC BY 2.0)',
      maxSeconds: 5,
      frameInWindow: false,
    },
    {
      id: 'takeoff',
      label: 'Escena 2 · Despegue y ascenso',
      headline: 'Aceleración en pista y ascenso inicial',
      caption:
        'Secuencia de video real de despegue optimizada con FFmpeg. La aeronave gana altitud rumbo a América Latina.',
      mediaKind: 'video',
      src: '/media/viaje/videos/despegue.mp4',
      posterSrc: '/media/viaje/despegue-pista.jpg',
      credit: 'Wikimedia Commons (CC BY-SA 4.0)',
      maxSeconds: 7.5,
      frameInWindow: true,
    },
    {
      id: 'cruise',
      label: 'Escena 3 · Vuelo sobre las nubes',
      headline: 'Altitud de crucero',
      caption: isPeru
        ? 'Travesía aérea ilustrativa hacia Lima, Cusco y la cordillera de los Andes.'
        : 'Travesía aérea ilustrativa hacia Ciudad de México, Teotihuacán y el Caribe mexicano.',
      mediaKind: 'video',
      src: '/media/viaje/videos/vuelo-nubes.mp4',
      posterSrc: '/media/viaje/vuelo-nubes-ala.jpg',
      credit: 'Wikimedia Commons (CC BY 3.0)',
      maxSeconds: 7.5,
      frameInWindow: true,
    },
    {
      id: 'landing',
      label: 'Escena 4 · Descenso y aterrizaje',
      headline: `Llegada a ${destinationTitle}`,
      caption: isPeru
        ? '«Hemos iniciado el descenso hacia el Perú. Gracias por viajar con Rutas de América Latina — Experiencias que inspiran».'
        : '«Hemos iniciado el descenso hacia México. Gracias por viajar con Rutas de América Latina — Experiencias que inspiran».',
      mediaKind: 'video',
      src: '/media/viaje/videos/aterrizaje.mp4',
      posterSrc: isPeru
        ? '/media/peru/machu-picchu/hero.jpg'
        : '/media/mexico/ciudad-de-mexico/hero.jpg',
      credit: 'Wikimedia Commons (CC BY-SA 4.0)',
      maxSeconds: 7.5,
      frameInWindow: true,
    },
  ];

  const [stageIdx, setStageIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [cabinPanX, setCabinPanX] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dragRef = useRef({ active: false, startX: 0, originX: 0 });
  const boardingTimerRef = useRef<number | null>(null);

  const stage = stages[stageIdx] ?? stages[0]!;
  const nextStage = stages[stageIdx + 1];

  const advanceStage = useCallback(() => {
    if (stageIdx < stages.length - 1) {
      setVideoFailed(false);
      setStageIdx((i) => i + 1);
    } else {
      onComplete();
    }
  }, [stageIdx, stages.length, onComplete]);

  // Sincronizar audio de transición y narración de embarque/llegada si no está silenciado
  useEffect(() => {
    audioService.playTransitionCue('flight');
    if (!muted && (stage.id === 'boarding' || stage.id === 'landing')) {
      audioService.speak(stage.caption.replace(/[«»]/g, ''));
    }
    return () => {
      audioService.stopNarration();
    };
  }, [stageIdx, stage.id, stage.caption, muted]);

  const handleRestartFlight = () => {
    setVideoFailed(false);
    setPaused(false);
    setStageIdx(0);
  };

  // Temporizador únicamente para la escena panorámica de embarque (las escenas de video avanzan por eventos de reproducción)
  useEffect(() => {
    if (stage.mediaKind !== 'cabin-panorama' || paused) return;
    const ms = reducedMotion ? 1800 : stage.maxSeconds * 1000;
    boardingTimerRef.current = window.setTimeout(advanceStage, ms);
    return () => {
      if (boardingTimerRef.current !== null) {
        window.clearTimeout(boardingTimerRef.current);
        boardingTimerRef.current = null;
      }
    };
  }, [stage, paused, reducedMotion, advanceStage]);

  // Control real de reproducción/pausa del elemento <video>
  useEffect(() => {
    const el = videoRef.current;
    if (!el || stage.mediaKind !== 'video') return;
    if (paused) {
      el.pause();
    } else {
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Si el navegador bloquea reproducción automática con audio, garantizar inicio silenciado
          el.muted = true;
          void el.play().catch(() => setVideoFailed(true));
        });
      }
    }
  }, [paused, stageIdx, stage.mediaKind]);

  // Fallback seguro si un video no puede reproducirse en el dispositivo
  useEffect(() => {
    if (!videoFailed || paused) return;
    const t = window.setTimeout(advanceStage, 2600);
    return () => window.clearTimeout(t);
  }, [videoFailed, paused, advanceStage]);

  const handleVideoTimeUpdate = () => {
    const el = videoRef.current;
    if (!el || paused) return;
    const limit = reducedMotion ? 2.5 : stage.maxSeconds;
    if (el.currentTime >= limit) {
      advanceStage();
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (stage.mediaKind !== 'cabin-panorama') return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = { active: true, startX: e.clientX, originX: cabinPanX };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = ((e.clientX - dragRef.current.startX) / window.innerWidth) * 38;
    setCabinPanX(Math.max(-18, Math.min(18, dragRef.current.originX + dx)));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      data-testid="flight-transition-overlay"
      data-flight-stage={stage.id}
      role="dialog"
      aria-modal="true"
      aria-label={`Simulación de vuelo comercial hacia ${destinationTitle}`}
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#02060D] text-[#F5F0E6] select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Precarga controlada únicamente del siguiente clip de video */}
      {nextStage?.mediaKind === 'video' && (
        <video
          key={`preload-${nextStage.id}`}
          src={nextStage.src}
          preload="metadata"
          muted
          playsInline
          aria-hidden="true"
          className="hidden"
        />
      )}

      {/* Escenario visual: cabina panorámica real o ventanilla con video real en movimiento */}
      <div className="absolute inset-0 overflow-hidden">
        {stage.mediaKind === 'cabin-panorama' ? (
          <div className="relative h-full w-full cursor-grab active:cursor-grabbing">
            <img
              src={stage.src}
              alt="Interior panorámico de cabina comercial Boeing 787"
              draggable={false}
              className="h-full w-full object-cover transition-transform duration-150 ease-out"
              style={{
                transform: `translate3d(${cabinPanX}%, 0, 0) scale(1.22)`,
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#02060D]/70 via-transparent to-[#02060D]/90"
            />
          </div>
        ) : (
          /* Composición de pasajero junto a la ventanilla con video real reproduciéndose detrás */
          <div className="relative flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_center,#142234_0%,#060c14_78%)]">
            {/* Paredes interiores sutiles de cabina */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(5,10,18,0.88)_0%,rgba(22,34,50,0.25)_24%,rgba(22,34,50,0.25)_76%,rgba(5,10,18,0.88)_100%)]"
            />

            {/* Marco de ventanilla comercial con video real en su interior */}
            <div className="relative h-[70vh] w-[86vw] max-w-3xl overflow-hidden rounded-[38%_38%_34%_34%/28%_28%_24%_24%] border-[14px] border-[#1f2c3d] bg-[#040a12] shadow-[inset_0_0_55px_rgba(0,0,0,0.72),0_24px_80px_rgba(0,0,0,0.9)]">
              {videoFailed ? (
                <img
                  src={stage.posterSrc}
                  alt={stage.headline}
                  className="h-full w-full object-cover"
                />
              ) : (
                <video
                  ref={videoRef}
                  key={stage.src}
                  data-testid="flight-stage-video"
                  src={stage.src}
                  poster={stage.posterSrc}
                  autoPlay
                  playsInline
                  muted={muted}
                  preload="auto"
                  onTimeUpdate={handleVideoTimeUpdate}
                  onEnded={advanceStage}
                  onError={() => setVideoFailed(true)}
                  className="h-full w-full object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#02060D]/40 via-transparent to-[#02060D]/20"
              />
            </div>
          </div>
        )}
      </div>

      {/* Barra superior del vuelo */}
      <div className="relative z-20 flex items-center justify-between gap-3 px-5 py-4 sm:px-8 sm:py-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D9B77D]/50 bg-[#050E17]/84 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9B77D] backdrop-blur-md">
          {stage.id === 'takeoff' ? (
            <PlaneTakeoff className="h-3.5 w-3.5" aria-hidden="true" />
          ) : stage.id === 'landing' ? (
            <PlaneLanding className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Plane className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{stage.label}</span>
        </div>

        <div className="flex items-center gap-2">
          {stage.mediaKind === 'cabin-panorama' && (
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/78 px-3 py-1 text-[10px] text-[#C8C1B4] backdrop-blur-md">
              <MoveHorizontal className="h-3 w-3 text-[#D9B77D]" aria-hidden="true" />
              <span>Arrastra para mirar la cabina</span>
            </span>
          )}
          <button
            type="button"
            onClick={toggleMuted}
            aria-label={muted ? 'Activar sonido del vuelo' : 'Silenciar sonido del vuelo'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/80 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#C8C1B4]" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Reanudar secuencia de vuelo' : 'Pausar secuencia de vuelo'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F5F0E6]/25 bg-[#050E17]/80 text-[#F5F0E6] backdrop-blur-md hover:border-[#D9B77D] cursor-pointer"
          >
            {paused ? (
              <Play className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5 text-[#D9B77D]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={handleRestartFlight}
            aria-label="Repetir simulación de vuelo"
            title="Repetir vuelo"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#050E17]/80 text-white backdrop-blur-md hover:border-emerald-400 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onComplete}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#050E17]/82 px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] text-white backdrop-blur-md hover:border-emerald-400 hover:text-emerald-300 cursor-pointer"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Omitir vuelo</span>
          </button>
        </div>
      </div>

      {/* Información y navegación inferior de etapas */}
      <div className="relative z-20 flex flex-col gap-4 px-5 pb-6 sm:px-8 sm:pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl space-y-2 rounded-xl border border-white/15 bg-[#050E17]/86 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.18em] text-emerald-400">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Ruta ilustrativa · {isPeru ? 'Rumbo Andino (PE)' : 'Rumbo Norte (MX)'}
            </span>
            <span className="text-slate-300">
              {Math.round(((stageIdx + 1) / stages.length) * 100)} %
            </span>
          </div>
          {/* Pantalla ilustrativa de progreso de vuelo */}
          <div className="flex items-center gap-2 text-[10px] text-slate-300">
            <span>Origen</span>
            <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                style={{ width: `${Math.round(((stageIdx + 1) / stages.length) * 100)}%` }}
              />
            </div>
            <span className="font-semibold text-emerald-300">
              {isPeru ? 'Perú' : 'México'}
            </span>
          </div>
          <h2 className="font-display text-xl text-[#F5F0E6] sm:text-2xl">
            {stage.headline}
          </h2>
          <p className="text-xs leading-relaxed text-slate-200">{stage.caption}</p>
          <p className="text-[9px] text-slate-400">
            Recurso: {stage.credit} · Simulación académica (sin datos operacionales comerciales)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Etapas del vuelo"
            className="flex items-center gap-1.5 rounded-full border border-[#F5F0E6]/20 bg-[#050E17]/80 px-3 py-1.5 backdrop-blur-md"
          >
            {stages.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setVideoFailed(false);
                  setStageIdx(idx);
                }}
                aria-label={s.label}
                aria-pressed={idx === stageIdx}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === stageIdx
                    ? 'w-7 bg-[#D9B77D]'
                    : idx < stageIdx
                      ? 'w-2.5 bg-[#D9B77D]/55'
                      : 'w-2.5 bg-[#F5F0E6]/30 hover:bg-[#F5F0E6]/60'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={advanceStage}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#D9B77D] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#081522] hover:bg-[#E7CCA0] cursor-pointer"
          >
            <span>
              {stageIdx < stages.length - 1
                ? 'Siguiente escena'
                : `Llegar a ${destinationTitle}`}
            </span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
